import heapq

def dijkstra(graph, start):
    dist = {node: float("inf") for node in graph.nodes()}
    dist[start] = 0
    pq = [(0, start)]
    visited = set()
    states = []

    while pq:
        d, node = heapq.heappop(pq)
        if node in visited:
            continue
        visited.add(node)

        states.append({
            "current": node,
            "visited": list(visited),
            "distances": {k: (v if v != float("inf") else "Infinity") for k, v in dist.items()}
        })

        for nei in graph[node]:
            if dist[node] + 1 < dist[nei]:
                dist[nei] = dist[node] + 1
                heapq.heappush(pq, (dist[nei], nei))

    return states
