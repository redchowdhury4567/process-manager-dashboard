def fcfs(processes):
    time = 0
    result = []

    for p in processes:
        start = time
        time += p['burst']
        result.append({
            'pid': p['pid'],
            'start': start,
            'end': time
        })
    return result


def round_robin(processes, quantum):
    queue = processes[:]
    time = 0
    result = []

    while queue:
        p = queue.pop(0)
        exec_time = min(quantum, p['burst'])

        result.append({
            'pid': p['pid'],
            'start': time,
            'end': time + exec_time
        })

        time += exec_time
        p['burst'] -= exec_time

        if p['burst'] > 0:
            queue.append(p)

    return result


def priority_scheduling(processes):
    processes = sorted(processes, key=lambda x: x['priority'])
    return fcfs(processes)