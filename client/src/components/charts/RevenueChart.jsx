import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function RevenueChart({ data, width = 560, height = 280 }) {
  const ref = useRef();
  useEffect(() => {
    const svg = d3.select(ref.current).attr('viewBox', `0 0 ${width} ${height}`);
    svg.selectAll('*').remove();
    if (!data.length) return;
    const m = { top: 15, right: 15, bottom: 30, left: 55 };
    const x = d3.scalePoint().domain(data.map((d) => d.month)).range([m.left, width - m.right]).padding(0.3);
    const y = d3.scaleLinear().domain([0, d3.max(data, (d) => d.revenue)]).nice().range([height - m.bottom, m.top]);
    svg.append('g').attr('transform', `translate(0,${height - m.bottom})`).call(d3.axisBottom(x));
    svg.append('g').attr('transform', `translate(${m.left},0)`).call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('~s')));
    svg.append('path').datum(data).attr('fill', 'none').attr('stroke', '#0d6efd').attr('stroke-width', 2.5)
      .attr('d', d3.line().x((d) => x(d.month)).y((d) => y(d.revenue)).curve(d3.curveMonotoneX));
    svg.selectAll('circle').data(data).join('circle').attr('cx', (d) => x(d.month)).attr('cy', (d) => y(d.revenue)).attr('r', 4).attr('fill', '#0d6efd')
      .append('title').text((d) => `${d.month}: $${d.revenue.toLocaleString()}`);
  }, [data, width, height]);
  return <svg ref={ref} className="w-100" />;
}
