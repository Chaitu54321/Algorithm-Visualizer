def solve_dp(problem: str, params: dict):
    # Default to fibonacci if problem implies it or is missing but n exists
    if not problem:
        if "n" in params: problem = "fibonacci"
    
    if problem and (problem == "fibonacci" or problem.startswith("fib")):
        return fibonacci(params.get("n", 5))
    elif problem == "grid_paths":
        return grid_paths(params.get("rows", 3), params.get("cols", 3))
    return []

def fibonacci(n: int):
    """
    Returns step-by-step DP states for Fibonacci.
    """
    if n < 0:
        return []

    dp = [0] * (n + 1)
    states = []

    # Initial State
    states.append({
        "type": "1D",
        "dp": dp.copy(),
        "highlights": [],
        "description": "Initialized DP array"
    })

    if n >= 1:
        dp[1] = 1
        states.append({
            "type": "1D",
            "dp": dp.copy(),
            "highlights": [1],
            "description": "Base case: dp[1] = 1"
        })

    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
        states.append({
            "type": "1D",
            "dp": dp.copy(),
            "highlights": [i, i-1, i-2],
            "description": f"dp[{i}] = dp[{i-1}] + dp[{i-2}] = {dp[i]}"
        })

    return states

def grid_paths(rows: int, cols: int):
    """
    Unique paths in a grid from (0,0) to (rows-1, cols-1).
    """
    dp = [[0 for _ in range(cols)] for _ in range(rows)]
    states = []
    
    # Initialize
    for r in range(rows):
        dp[r][0] = 1
    for c in range(cols):
        dp[0][c] = 1

    states.append({
        "type": "2D",
        "dp": [row[:] for row in dp],
        "highlights": [],
        "description": "Initialized first row and col with 1"
    })

    for r in range(1, rows):
        for c in range(1, cols):
            dp[r][c] = dp[r-1][c] + dp[r][c-1]
            states.append({
                "type": "2D",
                "dp": [row[:] for row in dp],
                "highlights": [[r, c], [r-1, c], [r, c-1]],
                "description": f"dp[{r}][{c}] = {dp[r-1][c]} + {dp[r][c-1]}"
            })
            
    return states
