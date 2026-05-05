from flask import Flask, jsonify, render_template, request
import psutil, os, signal
from scheduler import fcfs, round_robin, priority_scheduling

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/stats')
def stats():
    cpu = psutil.cpu_percent(interval=1)
    memory = psutil.virtual_memory().percent

    processes = []
    for p in psutil.process_iter(['pid', 'name', 'cpu_percent']):
        processes.append(p.info)

    return jsonify({
        "cpu": cpu,
        "memory": memory,
        "processes": processes[:15]
    })

@app.route('/kill', methods=['POST'])
def kill_process():
    pid = int(request.json['pid'])
    try:
        os.kill(pid, signal.SIGTERM)
        return jsonify({"status": "success"})
    except:
        return jsonify({"status": "error"})

@app.route('/schedule', methods=['POST'])
def schedule():
    data = request.json
    algo = data['algorithm']
    processes = data['processes']

    if algo == "fcfs":
        result = fcfs(processes)
    elif algo == "rr":
        result = round_robin(processes, data.get('quantum', 2))
    elif algo == "priority":
        result = priority_scheduling(processes)

    return jsonify(result)

if __name__ == '__main__':
    app.run(debug=True)