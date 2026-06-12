from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os

load_dotenv()

from routes.upload_routes      import upload_bp
from routes.chat_routes        import chat_bp
from routes.translation_routes import translation_bp
from routes.search_routes      import search_bp
from routes.similarity_routes  import similarity_bp
from routes.report_routes      import report_bp

app = Flask(__name__)
CORS(app)

app.config['MAX_CONTENT_LENGTH'] = int(os.getenv('MAX_CONTENT_LENGTH', 16777216))
app.config['UPLOAD_FOLDER']      = os.getenv('UPLOAD_FOLDER', 'uploads')

app.register_blueprint(upload_bp,      url_prefix='/api/upload')
app.register_blueprint(chat_bp,        url_prefix='/api/chat')
app.register_blueprint(translation_bp, url_prefix='/api/translate')
app.register_blueprint(search_bp,      url_prefix='/api/search')
app.register_blueprint(similarity_bp,  url_prefix='/api/similarity')
app.register_blueprint(report_bp,      url_prefix='/api/report')

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'AI Document Intelligence Assistant running'})

@app.route('/api/stats', methods=['GET'])
def global_stats():
    from utils.helpers import get_aggregate_stats
    return jsonify(get_aggregate_stats())

if __name__ == '__main__':
    port  = int(os.getenv('FLASK_PORT', 5000))
    debug = os.getenv('FLASK_DEBUG', 'True') == 'True'
    app.run(debug=debug, port=port)
