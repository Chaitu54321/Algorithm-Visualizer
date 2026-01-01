def dfs(graph, start):
    visited = set()
    states = []

    def helper(node):
        visited.add(node)
        states.append({
            "current": node,
            "visited": list(visited)
        })
        for nei in graph[node]:
            if nei not in visited:
                helper(nei)

    helper(start)
    return states
