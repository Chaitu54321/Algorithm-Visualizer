const svgEl = document.getElementById("viz-svg");
const statusEl = document.getElementById("status");
let width = svgEl.clientWidth;
let height = svgEl.clientHeight;

const svg = d3.select("#viz-svg");
let simulation, nodeEls, linkEls, textEls;
let transform = d3.zoomIdentity;

// Zoom Support
const zoom = d3.zoom()
  .scaleExtent([0.1, 4])
  .on("zoom", (e) => {
    transform = e.transform;
    svg.selectAll("g").attr("transform", transform);
  });

svg.call(zoom);

// Resize Observer
const resizeObserver = new ResizeObserver(entries => {
  for (let entry of entries) {
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    if (simulation) {
      simulation.force("center", d3.forceCenter(width / 2, height / 2));
      simulation.alpha(0.3).restart();
    }
  }
});
resizeObserver.observe(svgEl);

function buildGraph(graph) {
  svg.selectAll("*").remove(); // Clear previous graph
  
  // Container Group for Zooming
  const g = svg.append("g");

  const nodes = Object.keys(graph).map(id => ({ id }));
  const links = [];

  for (let u in graph) {
    if (graph[u]) {
      graph[u].forEach(v => {
        // Ensure target node exists to avoid D3 crashes
        if (!graph[v] && !nodes.find(n => n.id === v)) {
          nodes.push({ id: v });
        }
        links.push({ source: u, target: v });
      });
    }
  }

  statusEl.textContent = `Graph loaded with ${nodes.length} nodes and ${links.length} edges.`;

  simulation = d3.forceSimulation(nodes)
    .force("link", d3.forceLink(links).id(d => d.id).distance(100))
    .force("charge", d3.forceManyBody().strength(-400))
    .force("center", d3.forceCenter(width / 2, height / 2))
    .force("collide", d3.forceCollide(30));

  linkEls = g.append("g")
    .attr("class", "links")
    .selectAll("line")
    .data(links)
    .enter()
    .append("line")
    .attr("stroke", "#475569")
    .attr("stroke-width", 2);

  const nodeGroup = g.append("g")
    .attr("class", "nodes")
    .selectAll("g")
    .data(nodes)
    .enter()
    .append("g")
    .call(d3.drag()
      .on("start", dragStart)
      .on("drag", dragging)
      .on("end", dragEnd)
    );

  nodeEls = nodeGroup.append("circle")
    .attr("r", 15)
    .attr("fill", "var(--node-default)"); // CSS var

  textEls = nodeGroup.append("text")
    .text(d => d.id)
    .attr("fill", "white")
    .attr("text-anchor", "middle")
    .attr("dy", -25)
    .style("pointer-events", "none")
    .style("font-size", "12px")
    .style("text-shadow", "0 0 3px black");

  simulation.on("tick", () => {
    linkEls
      .attr("x1", d => d.source.x)
      .attr("y1", d => d.source.y)
      .attr("x2", d => d.target.x)
      .attr("y2", d => d.target.y);

    nodeGroup.attr("transform", d => `translate(${d.x},${d.y})`);
  });
}

function dragStart(event, d) {
  if (!event.active) simulation.alphaTarget(0.3).restart();
  d.fx = d.x;
  d.fy = d.y;
}

function dragging(event, d) {
  d.fx = event.x;
  d.fy = event.y;
}

function dragEnd(event, d) {
  if (!event.active) simulation.alphaTarget(0);
  d.fx = null;
  d.fy = null;
}

let animationInterval;

function animate(states) {
  if (animationInterval) clearInterval(animationInterval);
  
  let i = 0;
  statusEl.textContent = "Animation Started...";
  
  animationInterval = setInterval(() => {
    if (i >= states.length) {
      clearInterval(animationInterval);
      statusEl.textContent = "Animation Completed!";
      return;
    }

    const state = states[i];
    
    // Reset all nodes first (optional, or keep cumulative)
    // Here we keep cumulative changes based on state
    
    nodeEls.attr("fill", d => {
      if (state.current === d.id) return "var(--node-active)";
      if (state.visited && state.visited.includes(d.id)) return "var(--node-visited)";
      // Add queue visualization if available
      if (state.queue && state.queue.includes(d.id)) return "var(--node-queue)";
        
      // Keep visited status if not current
      // This logic depends on what backend returns. 
      // If backend returns snapshot, we just render snapshot.
      return "var(--node-default)";
    });
    
    // Pulse animation for current node
    nodeEls.filter(d => d.id === state.current)
      .attr("r", 25)
      .transition()
      .duration(300)
      .attr("r", 15);

    statusEl.textContent = `Step ${i + 1}/${states.length}: Visiting ${state.current}`;
    i++;
  }, 1000); // 1 second per step
}

async function runAlgo(algo) {
  if (animationInterval) clearInterval(animationInterval);
  
  const graphText = document.getElementById("graphInput").value;
  const start = document.getElementById("startNode").value.trim();
  
  let graph;
  try {
    graph = JSON.parse(graphText);
  } catch (e) {
    statusEl.innerHTML = `<span style="color:var(--node-active)">Invalid JSON in Graph Input</span>`;
    return;
  }
  
  if (!start) {
    statusEl.innerHTML = `<span style="color:var(--node-active)">Please enter a start node</span>`;
    return;
  }

  buildGraph(graph);
  
  statusEl.textContent = `Running ${algo.toUpperCase()}...`;

  try {
    const res = await fetch(`http://localhost:8000/${algo}`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ graph, start })
    });
    
    if (!res.ok) throw new Error("Backend Error");
    
    const states = await res.json();
    animate(states);
  } catch (err) {
    console.error(err);
    statusEl.innerHTML = `<span style="color:var(--node-active)">Error connecting to backend</span>`;
  }
}

// Initialize with default value
window.onload = () => {
    try {
        const defaultGraph = JSON.parse(document.getElementById("graphInput").value);
        buildGraph(defaultGraph);
    } catch(e) {}
}
