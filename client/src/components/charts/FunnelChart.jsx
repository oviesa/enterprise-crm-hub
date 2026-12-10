import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const ORDER = ['lead', 'qualified', 'proposal', 'negotiation', 'won'];

export default function FunnelChart({ data, width = 480, height = 280 }) {
  const ref = useRef();
  useEffect(() => {
    const rows = ORDER.map((s) => data.find((d) => d.stage === s) || { stage: s, count: 0 });
    const svg = d3.select(ref.current).attr('viewBox', `0 0 ${width} ${height}`);
    svg.selectAll('*').remove();
    const m = { top: 10, right: 40, bottom: 10, left: 90 };
    const x = d3.scaleLinear().domain([0, d3.max(rows, (d) => d.count) || 1]).range([0, width - m.left - m.right]);
    const y = d3.scaleBand().domain(ORDER).range([m.top, height - m.bottom]).padding(0.2);
    const g = svg.append('g').attr('transform', `translate(${m.left},0)`);
    g.selectAll('rect').data(rows).join('rect')
      .attr('y', (d) => y(d.stage)).attr('height', y.bandwidth()).attr('x', 0).attr('rx', 4)
      .attr('fill', (d) => (d.stage === 'won' ? '#198754' : '#0d6efd'))
      .attr('width', 0).transition().duration(600).attr('width', (d) => x(d.count));
    g.selectAll('text.v').data(rows).join('text').attr('class', 'v')
      .attr('x', (d) => x(d.count) + 6).attr('y', (d) => y(d.stage) + y.bandwidth() / 2 + 4).attr('font-size', 12).text((d) => d.count);
    svg.append('g').attr('transform', `translate(${m.left},0)`).call(d3.axisLeft(y).tickSize(0)).select('.domain').remove();
  }, [data, width, height]);
  return <svg ref={ref} className="w-100" />;
}
