from flask import Blueprint, request, jsonify, send_file
import os
from reports.report_generator import generate_report

report_bp = Blueprint('report', __name__)

@report_bp.route('/generate', methods=['POST'])
def create_report():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    try:
        filepath = generate_report(data)
        filename = os.path.basename(filepath)
        return jsonify({
            'success':      True,
            'filename':     filename,
            'download_url': f'/api/report/download/{filename}',
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@report_bp.route('/download/<filename>', methods=['GET'])
def download(filename):
    path = os.path.join('uploads/reports', filename)
    if not os.path.exists(path):
        return jsonify({'error': 'Report not found'}), 404
    return send_file(path, as_attachment=True,
                     download_name=filename, mimetype='application/pdf')
