import http.server
import socketserver
import os
import random
import json
import urllib.parse
from http import HTTPStatus

PORT = 8000
DATA_DIR = "data"

class DrawingAPIHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Allow cross-origin requests specifically for local development if accessed differently
        self.send_header('Access-Control-Allow-Origin', '*')
        super().end_headers()

    def do_GET(self):
        parsed_path = urllib.parse.urlparse(self.path)
        
        if parsed_path.path == '/api/categories':
            try:
                files = [f[:-7] for f in os.listdir(DATA_DIR) if f.endswith('.ndjson')]
                files.sort()
                self.send_response(HTTPStatus.OK)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps(files).encode('utf-8'))
            except Exception as e:
                print(f"API Error: {e}")
                self.send_response(HTTPStatus.INTERNAL_SERVER_ERROR)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
        elif parsed_path.path == '/api/drawing/random':
            try:
                query = urllib.parse.parse_qs(parsed_path.query)
                category_param = query.get('category', [None])[0]
                
                valid_categories = []
                if category_param and category_param != 'random':
                    requested_cats = [c.strip() for c in category_param.split(',')]
                    for cat in requested_cats:
                        if os.path.exists(os.path.join(DATA_DIR, f"{cat}.ndjson")):
                            valid_categories.append(cat)
                    
                    if not valid_categories:
                        self.send_error(HTTPStatus.NOT_FOUND, f"No valid categories found in: {category_param}")
                        return
                
                try:
                    count_str = query.get('count', ['1'])[0]
                    count = int(count_str)
                except ValueError:
                    count = 1
                
                count = min(max(count, 1), 50)
                
                results = []
                for _ in range(count):
                    if valid_categories:
                        chosen_cat = random.choice(valid_categories)
                        filename = f"{chosen_cat}.ndjson"
                        filepath = os.path.join(DATA_DIR, filename)
                    else:
                        files = [f for f in os.listdir(DATA_DIR) if f.endswith('.ndjson')]
                        if not files:
                            self.send_error(HTTPStatus.NOT_FOUND, "No ndjson files found in data directory")
                            return
                        random_file = random.choice(files)
                        filepath = os.path.join(DATA_DIR, random_file)
                    
                    filesize = os.path.getsize(filepath)
                    
                    # 2. Pick a random drawing. 
                    # Seek to a random byte offset. We need at least an offset margin
                    # to read a line fully.
                    offset = random.randint(0, max(0, filesize - 150000))
                    
                    data = None
                    with open(filepath, 'r', encoding='utf-8') as f:
                        f.seek(offset)
                        # The first line parsed here might be broken since we seeked randomly.
                        # Toss it by reading till the first newline.
                        if offset != 0:
                            f.readline()
                        
                        for _ in range(1000):  # Limit attempts to prevent infinite loops
                            line = f.readline()
                            
                            # If we accidentally hit EOF or got nothing, just fallback to start
                            if not line:
                                f.seek(0)
                                line = f.readline()
                                if not line:
                                    break
                                    
                            try:
                                parsed_data = json.loads(line)
                                if parsed_data.get("recognized") is True:
                                    data = parsed_data
                                    break
                            except json.JSONDecodeError:
                                continue
                                
                    if data is not None:
                        results.append(data)
                            
                if not results:
                    self.send_error(HTTPStatus.NOT_FOUND, "Could not find a recognized drawing")
                    return
                
                self.send_response(HTTPStatus.OK)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                
                if 'count' in query:
                    self.wfile.write(json.dumps(results).encode('utf-8'))
                else:
                    self.wfile.write(json.dumps(results[0]).encode('utf-8'))
                
            except Exception as e:
                print(f"API Error: {e}")
                self.send_response(HTTPStatus.INTERNAL_SERVER_ERROR)
                self.send_header('Content-type', 'application/json')
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(e)}).encode('utf-8'))
        else:
            # Fallback to serving the file
            super().do_GET()

if __name__ == "__main__":
    # Change CWD to the absolute path of this script to safely serve static files.
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(("", PORT), DrawingAPIHandler) as httpd:
        print(f"API Setup completed. Serving static files and API at http://localhost:{PORT}")
        httpd.serve_forever()
