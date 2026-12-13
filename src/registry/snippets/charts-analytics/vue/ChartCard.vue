<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import { areaPath, cartesianLayout, chartColor, formatCompact, indexAt, smoothPath, type ChartSeries } from './chart-utils';
import './chart.css';

const props = withDefaults(
  defineProps<{
    title: string;
    labels: string[];
    series: ChartSeries[];
    type?: 'area' | 'bar' | 'line';
    height?: number;
    showGrid?: boolean;
    showLegend?: boolean;
  }>(),
  { type: 'area', height: 240, showGrid: true, showLegend: true },
);

const id = useId();
const plot = ref<HTMLDivElement | null>(null);
const width = ref(560);
const active = ref<number | null>(null);
let ro: ResizeObserver | undefined;

onMounted(() => {
  ro = new ResizeObserver(([e]) => (width.value = Math.max(240, Math.round(e.contentRect.width))));
  if (plot.value) ro.observe(plot.value);
});
onBeforeUnmount(() => ro?.disconnect());

const bars = computed(() => props.type === 'bar');
const layout = computed(() => cartesianLayout(props.series, props.labels.length, width.value, props.height, bars.value));
const color = (i: number) => props.series[i].color ?? chartColor(i);
const points = (s: ChartSeries) => s.values.map((v, i) => [layout.value.x(i), layout.value.y(v)] as [number, number]);

function onPointer(e: PointerEvent) {
  const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
  active.value = indexAt(layout.value, ((e.clientX - rect.left) / rect.width) * width.value, props.labels.length, bars.value);
}

function onKey(e: KeyboardEvent) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault();
  const n = props.labels.length;
  const d = e.key === 'ArrowRight' ? 1 : -1;
  active.value = active.value === null ? 0 : (active.value + d + n) % n;
}
</script>

<template>
  <figure class="chart-card">
    <figcaption class="chart-card__title">{{ title }}</figcaption>
    <div ref="plot" class="chart-card__plot" tabindex="0" role="group" :aria-label="`${title}. Arrow keys move between points.`" :aria-describedby="`${id}-table`" @keydown="onKey" @blur="active = null">
      <svg :width="width" :height="height" :viewBox="`0 0 ${width} ${height}`" aria-hidden="true" @pointermove="onPointer" @pointerleave="active = null">
        <defs>
          <linearGradient v-for="(s, i) in series" :id="`${id}-${s.key}`" :key="s.key" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" :stop-color="color(i)" stop-opacity="0.28" />
            <stop offset="100%" :stop-color="color(i)" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <g v-for="t in layout.yTicks" :key="t">
          <line v-if="showGrid" class="chart-card__grid" :x1="layout.pad.left" :x2="width - layout.pad.right" :y1="layout.y(t)" :y2="layout.y(t)" />
          <text class="chart-card__tick" :x="layout.pad.left - 8" :y="layout.y(t)" dy="0.32em" text-anchor="end">{{ formatCompact(t) }}</text>
        </g>
        <text v-for="(l, i) in labels" :key="l" class="chart-card__tick" :x="layout.x(i)" :y="height - 8" text-anchor="middle">{{ l }}</text>
        <template v-for="(s, si) in series" :key="s.key">
          <template v-if="bars">
            <rect
              v-for="(v, i) in s.values"
              :key="i"
              :x="layout.pad.left + layout.band * i + layout.band * 0.15 + ((layout.band * 0.7) / series.length) * si"
              :y="layout.y(v)"
              :width="(layout.band * 0.7) / series.length - 1"
              :height="layout.baseline - layout.y(v)"
              rx="2"
              :fill="color(si)"
            />
          </template>
          <g v-else>
            <path v-if="type === 'area'" :d="areaPath(points(s), layout.baseline)" :fill="`url(#${id}-${s.key})`" />
            <path :d="smoothPath(points(s))" fill="none" :stroke="color(si)" stroke-width="2" />
            <circle v-if="active !== null" :cx="layout.x(active)" :cy="layout.y(s.values[active])" r="4" fill="var(--chart-surface)" :stroke="color(si)" stroke-width="2" />
          </g>
        </template>
      </svg>
      <div v-if="active !== null" class="chart-card__tooltip" :style="{ left: `${Math.min(Math.max(layout.x(active), 80), width - 80)}px` }">
        <strong>{{ labels[active] }}</strong>
        <span v-for="(s, i) in series" :key="s.key"><i :style="{ background: color(i) }" /> {{ s.label }} <b>{{ s.values[active].toLocaleString() }}</b></span>
      </div>
    </div>
    <ul v-if="showLegend" class="chart-card__legend">
      <li v-for="(s, i) in series" :key="s.key"><i :style="{ background: color(i) }" /> {{ s.label }}</li>
    </ul>
    <table :id="`${id}-table`" class="chart-card__sr-only">
      <caption>{{ title }}</caption>
      <tr>
        <th scope="col">Period</th>
        <th v-for="s in series" :key="s.key" scope="col">{{ s.label }}</th>
      </tr>
      <tr v-for="(l, i) in labels" :key="l">
        <th scope="row">{{ l }}</th>
        <td v-for="s in series" :key="s.key">{{ s.values[i] }}</td>
      </tr>
    </table>
  </figure>
</template>
