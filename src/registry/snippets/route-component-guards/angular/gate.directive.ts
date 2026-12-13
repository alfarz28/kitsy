import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { checkAccess, type Requirement } from './route-access';
import { SessionService } from './session.service';

/**
 * Structural gate with an optional else template:
 * <button *gate="{ permission: ['delete', 'projects'] }; else readOnly">Delete</button>
 * <ng-template #readOnly><span>Read only</span></ng-template>
 */
@Directive({ selector: '[gate]', standalone: true })
export class GateDirective {
  readonly gate = input.required<Requirement>();
  readonly gateElse = input<TemplateRef<unknown> | null>(null);

  private readonly tpl = inject(TemplateRef<unknown>);
  private readonly vcr = inject(ViewContainerRef);
  private readonly session = inject(SessionService);

  constructor() {
    effect(() => {
      const allowed = checkAccess(this.session.currentRole(), this.gate()).ok;
      this.vcr.clear();
      if (allowed) this.vcr.createEmbeddedView(this.tpl);
      else if (this.gateElse()) this.vcr.createEmbeddedView(this.gateElse()!);
    });
  }
}
