import { ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, input, signal, viewChild, type OnDestroy } from '@angular/core';
import { areaPath, cartesianLayout, chartColor, formatCompact, indexAt, smoothPath, type ChartSeries } from './chart-utils';

@Component({
  selector: 'app-chart-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './chart.css',
  template: `
    <figure class="chart-card">
      <figcaption class="chart-card__title">{{ title() }}</figcaption>
      <div #plot class="chart-card__plot" tabindex="0" role="group" [attr.aria-label]="title() + '. Arrow keys move between points.'" (keydown)="onKey($event)" (blur)="active.set(null)">
        <svg [attr.width]="width()" [attr.height]="height()" [attr.viewBox]="'0 0 ' + width() + ' ' + height()" aria-hidden="true" (pointermove)="onPointer($event)" (pointerleave)="active.set(null)">
          @for (t of layout().yTicks; track t) {
            @if (showGrid()) {
              <line class="chart-card__grid" [attr.x1]="layout().pad.left" [attr.x2]="width() - layout().pad.right" [attr.y1]="layout().y(t)" [attr.y2]="layout().y(t)" />
            }
            <text class="chart-card__tick" [attr.x]="layout().pad.left - 8" [attr.y]="layout().y(t)" dy="0.32em" text-anchor="end">{{ compact(t) }}</text>
          }
          @for (l of labels(); track l; let i = $index) {
            <text class="chart-card__tick" [attr.x]="layout().x(i)" [attr.y]="height() - 8" text-anchor="middle">{{ l }}</text>
          }
          @for (s of series(); track s.key; let si = $index) {
            @if (type() === 'bar') {
              @for (v of s.values; track $index; let i = $index) {
                <rect [attr.x]="barX(i, si)" [attr.y]="layout().y(v)" [attr.width]="barWidth() - 1" [attr.height]="layout().baseline - layout().y(v)" rx="2" [attr.fill]="color(si)" />
              }
            } @else {
              @if (type() === 'area') {
                <path [attr.d]="area(s)" [attr.fill]="color(si)" fill-opacity="0.15" />
              }
              <path [attr.d]="line(s)" fill="none" [attr.stroke]="color(si)" stroke-width="2" />
              @if (active() !== null) {
                <circle [attr.cx]="layout().x(active()!)" [attr.cy]="layout().y(s.values[active()!])" r="4" fill="var(--chart-surface)" [attr.stroke]="color(si)" stroke-width="2" />
              }
            }
          }
        </svg>
        @if (active() !== null) {
          <div class="chart-card__tooltip" [style.left.px]="tooltipLeft(active()!)">
            <strong>{{ labels()[active()!] }}</strong>
            @for (s of series(); track s.key; let si = $index) {
              <span><i [style.background]="color(si)"></i> {{ s.label }} <b>{{ s.values[active()!].toLocaleString() }}</b></span>
            }
          </div>
        }
      </div>
      @if (showLegend()) {
        <ul class="chart-card__legend">
          @for (s of series(); track s.key; let i = $index) {
            <li><i [style.background]="color(i)"></i> {{ s.label }}</li>
          }
        </ul>
      }
    </figure>
  `,
})
export class ChartCardComponent implements OnDestroy {
  readonly title = input.required<string>();
  readonly labels = input.required<string[]>();
  readonly series = input.required<ChartSeries[]>();
  readonly type = input<'area' | 'bar' | 'line'>('area');
  readonly height = input(240);
  readonly showGrid = input(true);
  readonly showLegend = input(true);

  protected readonly active = signal<number | null>(null);
  protected readonly width = signal(560);
  private readonly plot = viewChild.required<ElementRef<HTMLDivElement>>('plot');
  private ro?: ResizeObserver;

  protected readonly layout = computed(() => cartesianLayout(this.series(), this.labels().length, this.width(), this.height(), this.type() === 'bar'));
  protected readonly barWidth = computed(() => (this.layout().band * 0.7) / this.series().length);
  protected readonly compact = formatCompact;

  constructor() {
    afterNextRender(() => {
      this.ro = new ResizeObserver(([e]) => this.width.set(Math.max(240, Math.round(e.contentRect.width))));
      this.ro.observe(this.plot().nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.ro?.disconnect();
  }

  protected color(i: number): string {
    return this.series()[i].color ?? chartColor(i);
  }

  protected barX(i: number, si: number): number {
    const l = this.layout();
    return l.pad.left + l.band * i + l.band * 0.15 + this.barWidth() * si;
  }

  protected line(s: ChartSeries): string {
    return smoothPath(s.values.map((v, i) => [this.layout().x(i), this.layout().y(v)]));
  }

  protected area(s: ChartSeries): string {
    return areaPath(s.values.map((v, i) => [this.layout().x(i), this.layout().y(v)]), this.layout().baseline);
  }

  protected tooltipLeft(i: number): number {
    return Math.min(Math.max(this.layout().x(i), 80), this.width() - 80);
  }

  protected onPointer(e: PointerEvent): void {
    const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    this.active.set(indexAt(this.layout(), ((e.clientX - rect.left) / rect.width) * this.width(), this.labels().length, this.type() === 'bar'));
  }

  protected onKey(e: KeyboardEvent): void {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const n = this.labels().length;
    const d = e.key === 'ArrowRight' ? 1 : -1;
    this.active.update((a) => (a === null ? 0 : (a + d + n) % n));
  }
}
