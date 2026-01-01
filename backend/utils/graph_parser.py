import networkx as nx

def parse_graph(data):
    G = nx.Graph()
    for node, neighbors in data.items():
        for nei in neighbors:
            G.add_edge(node, nei)
    return G
