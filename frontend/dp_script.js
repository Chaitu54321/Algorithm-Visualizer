
// DP Support

async function runDP() {
    if (animationInterval) clearInterval(animationInterval);

    // Prompt user for problem type (simplification for now, or just default to fibonacci/grid based on input)
    // Ideally we have a dropdown, but for now let's just use the textbox
    
    // Set default if empty or graph-like
    const currentVal = document.getElementById("graphInput").value;
    if (!currentVal.includes("problem")) {
        const dpTemplate = {
            "problem": "fibonacci",
            "params": { "n": 6 }
        };
        document.getElementById("graphInput").value = JSON.stringify(dpTemplate, null, 2);
    }
    
    // Allow UI update
    await new Promise(r => setTimeout(r, 10));

    const text = document.getElementById("graphInput").value;
    let data;
    try {
        const parsed = JSON.parse(text);
        
        // UX Improvement: Handle raw number input
        if (typeof parsed === 'number') {
            data = {
                "problem": "fibonacci",
                "params": { "n": parsed }
            };
        } 
        // UX Improvement: Handle simple {"n": 5} object
        else if (parsed.n !== undefined && !parsed.problem) {
             data = {
                "problem": "fibonacci",
                "params": { "n": parsed.n }
            };
        }
        else {
            data = parsed;
        }

    } catch(e) {
        statusEl.innerHTML = `<span style="color:var(--node-active)">Invalid JSON</span>`;
        return;
    }

    statusEl.textContent = `Running DP: ${data.problem || 'fibonacci'}...`;

    try {
        const res = await fetch(`http://localhost:8000/dp`, {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data)
        });
        
        if (!res.ok) throw new Error("Backend Error");
        
        const states = await res.json();
        animateDP(states);
    } catch (err) {
        console.error(err);
        statusEl.innerHTML = `<span style="color:var(--node-active)">Error connecting to backend</span>`;
    }
}

function animateDP(states) {
    if (animationInterval) clearInterval(animationInterval);
    if (!states || states.length === 0) return;

    // Determine type
    const type = states[0].type || "1D"; // Default to 1D
    
    // Clear SVG
    svg.selectAll("*").remove();
    
    let i = 0;
    statusEl.textContent = "DP Animation Started...";

    animationInterval = setInterval(() => {
        if (i >= states.length) {
            clearInterval(animationInterval);
            statusEl.textContent = "DP Animation Completed!";
            return;
        }

        const state = states[i];
        renderDPState(state, type);
        
        statusEl.textContent = `Step ${i+1}/${states.length}: ${state.description || ''}`;
        i++;
    }, 1000);
}

function renderDPState(state, type) {
    svg.selectAll("*").remove(); // Redraw fresh each time for simplicity in DP
    
    if (type === "1D") {
        const arr = state.dp;
        const boxSize = 50;
        const startX = (width - (arr.length * boxSize)) / 2;
        const startY = height / 2 - 25;

        const g = svg.append("g");
        
        // Groups for each cell
        const cells = g.selectAll("g")
            .data(arr)
            .enter()
            .append("g")
            .attr("transform", (d, i) => `translate(${startX + i * boxSize}, ${startY})`);

        // Box
        cells.append("rect")
            .attr("width", boxSize)
            .attr("height", boxSize)
            .attr("fill", (d, idx) => {
                if (state.highlights && state.highlights.includes(idx)) return "var(--node-visited)";
                return "rgba(255,255,255,0.1)";
            })
            .attr("stroke", "var(--glass-border)");

        // Index
        cells.append("text")
            .text((d, idx) => idx)
            .attr("x", boxSize / 2)
            .attr("y", -10)
            .attr("fill", "var(--text-muted)")
            .attr("text-anchor", "middle")
            .style("font-size", "10px");

        // Value
        cells.append("text")
            .text(d => d)
            .attr("x", boxSize / 2)
            .attr("y", boxSize / 2 + 5)
            .attr("fill", "white")
            .attr("text-anchor", "middle")
             // Bold if highlighted
            .style("font-weight", (d, idx) => state.highlights && state.highlights.includes(idx) ? "bold" : "normal");
            
    } else if (type === "2D") {
        const grid = state.dp;
        const rows = grid.length;
        const cols = grid[0].length;
        const boxSize = 50;
        
        const totalW = cols * boxSize;
        const totalH = rows * boxSize;
        const startX = (width - totalW) / 2;
        const startY = (height - totalH) / 2;
        
        const g = svg.append("g");

        grid.forEach((row, r) => {
            row.forEach((val, c) => {
                const cell = g.append("g")
                    .attr("transform", `translate(${startX + c * boxSize}, ${startY + r * boxSize})`);

                let fill = "rgba(255,255,255,0.1)";
                // Highlights is array of [r,c]
                if (state.highlights && state.highlights.some(h => h[0] === r && h[1] === c)) {
                    fill = "var(--node-visited)";
                }

                cell.append("rect")
                    .attr("width", boxSize)
                    .attr("height", boxSize)
                    .attr("fill", fill)
                    .attr("stroke", "var(--glass-border)");

                cell.append("text")
                    .text(val)
                    .attr("x", boxSize / 2)
                    .attr("y", boxSize / 2 + 5)
                    .attr("fill", "white")
                    .attr("text-anchor", "middle");
            });
        });
    }
}
