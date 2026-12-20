import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { Character } from '../types';

interface Node extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  avatar: string;
  faction: string;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  source: string | Node;
  target: string | Node;
  type: 'friend' | 'enemy';
}

interface RelationshipWebProps {
  characters: Character[];
}

export default function RelationshipWeb({ characters }: RelationshipWebProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !containerRef.current || characters.length === 0) return;

    const width = containerRef.current.clientWidth;
    const height = 500;

    // Build graph data
    const nodes: Node[] = characters.map(c => ({
      id: c.id!,
      name: c.name,
      avatar: c.imageUrl,
      faction: c.faction
    }));

    const links: Link[] = [];

    // Map relationships
    characters.forEach(char => {
      // Find friends (exact name matches or close enough, since friends are string names)
      if (char.friends && char.friends !== "N/A" && char.friends !== "None") {
        const friendsList = char.friends.split(',').map(s => s.trim());
        friendsList.forEach(friendName => {
          const target = nodes.find(n => n.name.toLowerCase() === friendName.toLowerCase());
          if (target) {
            links.push({ source: char.id!, target: target.id, type: 'friend' });
          }
        });
      }
      if (char.enemies && char.enemies !== "N/A" && char.enemies !== "None") {
        const enemiesList = char.enemies.split(',').map(s => s.trim());
        enemiesList.forEach(enemyName => {
          const target = nodes.find(n => n.name.toLowerCase() === enemyName.toLowerCase());
          if (target) {
            links.push({ source: char.id!, target: target.id, type: 'enemy' });
          }
        });
      }
    });

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous render

    svg.attr("viewBox", [0, 0, width, height]);

    // Setup zoom
    const g = svg.append("g");
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });
    svg.call(zoom as any);

    // Get CSS variables for colors
    const style = getComputedStyle(document.body);
    const primaryColor = style.getPropertyValue('--theme-primary').trim() || '#22d3ee';
    const bgPanelColor = style.getPropertyValue('--theme-bg-panel').trim() || '#111c27';

    const simulation = d3.forceSimulation<Node>(nodes)
      .force("link", d3.forceLink<Node, Link>(links).id(d => d.id).distance(150))
      .force("charge", d3.forceManyBody().strength(-300))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(40));

    // Draw links
    const link = g.append("g")
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke", d => d.type === 'friend' ? '#10b981' : '#ef4444')
      .attr("stroke-opacity", 0.6)
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", d => d.type === 'friend' ? "0" : "5,5");

    // Draw nodes
    const node = g.append("g")
      .selectAll("g")
      .data(nodes)
      .join("g")
      .call(d3.drag<SVGGElement, Node>()
        .on("start", dragstarted)
        .on("drag", dragged)
        .on("end", dragended));

    // Clip path for avatars
    const defs = svg.append("defs");
    defs.selectAll("clipPath")
      .data(nodes)
      .join("clipPath")
      .attr("id", d => `clip-${d.id}`)
      .append("circle")
      .attr("r", 20);

    // Node circles (border)
    node.append("circle")
      .attr("r", 22)
      .attr("fill", bgPanelColor)
      .attr("stroke", primaryColor)
      .attr("stroke-width", 2);

    // Avatar images
    node.append("image")
      .attr("xlink:href", d => d.avatar)
      .attr("x", -20)
      .attr("y", -20)
      .attr("width", 40)
      .attr("height", 40)
      .attr("clip-path", d => `url(#clip-${d.id})`);

    // Node labels
    node.append("text")
      .text(d => d.name)
      .attr("x", 0)
      .attr("y", 35)
      .attr("text-anchor", "middle")
      .attr("fill", "#ffffff")
      .style("font-size", "10px")
      .style("font-family", "Share Tech Mono, monospace")
      .style("font-weight", "bold")
      .style("pointer-events", "none")
      .style("text-transform", "uppercase")
      .style("letter-spacing", "0.1em");

    simulation.on("tick", () => {
      link
        .attr("x1", d => (d.source as Node).x!)
        .attr("y1", d => (d.source as Node).y!)
        .attr("x2", d => (d.target as Node).x!)
        .attr("y2", d => (d.target as Node).y!);

      node
        .attr("transform", d => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any, d: Node) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: Node) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: Node) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    return () => {
      simulation.stop();
    };
  }, [characters]);

  return (
    <div className="glass-panel w-full border-[var(--color-border)] p-4 flex flex-col gap-4 relative">
      <div className="flex items-center justify-between">
         <h3 className="text-[var(--color-primary)] font-bold uppercase tracking-widest text-sm">Galactic Roster Matrix</h3>
         <div className="flex gap-4">
           <div className="flex items-center gap-2">
             <div className="w-4 h-1 bg-[#10b981]"></div>
             <span className="text-[10px] uppercase text-[var(--color-primary-muted)] tracking-widest">Ally</span>
           </div>
           <div className="flex items-center gap-2">
             <div className="w-4 h-1 bg-[#ef4444] border-dashed border-t-2 border-transparent"></div>
             <span className="text-[10px] uppercase text-[var(--color-primary-muted)] tracking-widest">Enemy</span>
           </div>
         </div>
      </div>
      <div ref={containerRef} className="w-full bg-[var(--color-bg-deep)] border border-[var(--color-border)] overflow-hidden cursor-move rounded">
        <svg ref={svgRef} className="w-full h-[500px]" />
      </div>
    </div>
  );
}
