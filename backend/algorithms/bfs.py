from collections import deque

def bfs(graph, start):
    visited = set([start])
    q = deque([start])
    states = []

    while q:
        node = q.popleft()
        states.append({
            "current": node,
            "visited": list(visited),
            "queue": list(q)
        })
        for nei in graph[node]:
            if nei not in visited:
                visited.add(nei)
                q.append(nei)

    return states
