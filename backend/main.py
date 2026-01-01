from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.algorithms.dp import solve_dp
from backend.algorithms.dfs import dfs
from backend.algorithms.bfs import bfs
from backend.algorithms.dijkstra import dijkstra
from backend.utils.graph_parser import parse_graph

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/dfs")
def run_dfs(data: dict):
    G = parse_graph(data["graph"])
    return dfs(G, data["start"])

@app.post("/bfs")
def run_bfs(data: dict):
    G = parse_graph(data["graph"])
    return bfs(G, data["start"])

@app.post("/dijkstra")
def run_dijkstra(data: dict):
    G = parse_graph(data["graph"])
    return dijkstra(G, data["start"])

@app.post("/dp")
def run_dp(data: dict):
    # data expected: { "problem": "fibonacci", "params": { "n": 5 } }
    return solve_dp(data.get("problem"), data.get("params", {}))



