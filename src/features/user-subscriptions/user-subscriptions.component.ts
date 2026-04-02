import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { DataService } from '../../core/data.service';
import type { CreateSubscriptionRequestDto, SubscriptionDto } from '../../models/models';

@Component({
  selector: 'app-user-subscriptions',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './user-subscriptions.component.html',
})
export class UserSubscriptionsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly data = inject(DataService);
  private readonly platformId = inject(PLATFORM_ID);

  applicationId: string | null = null;
  applicationUserId: string | null = null;
  applicationName = '';
  userLabel = '';

  loading = true;
  saving = false;
  errorMessage: string | null = null;
  formError: string | null = null;

  subscriptions: SubscriptionDto[] = [];

  planOptions: { id: string; label: string }[] = [];

  form = this.fb.group({
    applicationPlanId: ['', [Validators.required]],
    status: ['active', [Validators.required]],
    startedAt: ['', [Validators.required]],
    endedAt: [''],
    currentPeriodEnd: ['', [Validators.required]],
    trialEndAt: [''],
  });

  ngOnInit(): void {
    this.applicationId = this.route.snapshot.paramMap.get('applicationId');
    this.applicationUserId = this.route.snapshot.paramMap.get('userId');
    if (!this.applicationId || !this.applicationUserId) {
      void this.router.navigate(['/users']);
      return;
    }

    const app = this.data.getApplicationsSnapshot().find((a) => a.id === this.applicationId);
    this.applicationName = app?.name ?? '';
    this.planOptions =
      app?.plans
        .filter((p) => p.id)
        .map((p) => ({
          id: p.id as string,
          label: p.name || p.id || '',
        })) ?? [];

    const u = this.data.getUsersSnapshot().find(
      (x) => x.id === this.applicationUserId && x.applicationId === this.applicationId,
    );
    this.userLabel = u ? `${u.name} (${u.email})` : this.applicationUserId;

    const now = new Date();
    const inOneMonth = new Date(now);
    inOneMonth.setMonth(inOneMonth.getMonth() + 1);
    this.form.patchValue({
      startedAt: this.toLocalInput(now),
      currentPeriodEnd: this.toLocalInput(inOneMonth),
    });

    if (!isPlatformBrowser(this.platformId)) {
      this.loading = false;
      return;
    }

    this.loadSubscriptions();
  }

  loadSubscriptions(): void {
    if (!this.applicationId || !this.applicationUserId) {
      return;
    }
    this.loading = true;
    this.errorMessage = null;
    this.api.getSubscriptions(this.applicationId, this.applicationUserId).subscribe({
      next: (list) => {
        this.subscriptions = list;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = this.extractMessage(err);
        this.loading = false;
      },
    });
  }

  onSubmit(): void {
    if (this.form.invalid || !this.applicationId || !this.applicationUserId || this.saving) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    if (!v.applicationPlanId || !v.status || !v.startedAt || !v.currentPeriodEnd) {
      return;
    }
    const body: CreateSubscriptionRequestDto = {
      applicationPlanId: v.applicationPlanId,
      status: v.status,
      startedAt: this.fromLocalInput(v.startedAt),
      endedAt: v.endedAt ? this.fromLocalInput(v.endedAt) : null,
      currentPeriodEnd: this.fromLocalInput(v.currentPeriodEnd),
      trialEndAt: v.trialEndAt ? this.fromLocalInput(v.trialEndAt) : null,
    };

    this.saving = true;
    this.formError = null;
    this.api.createSubscription(this.applicationId, this.applicationUserId, body).subscribe({
      next: () => {
        this.saving = false;
        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        this.form.reset({
          applicationPlanId: this.planOptions[0]?.id ?? '',
          status: 'active',
          startedAt: this.toLocalInput(new Date()),
          endedAt: '',
          currentPeriodEnd: this.toLocalInput(nextMonth),
          trialEndAt: '',
        });
        this.loadSubscriptions();
      },
      error: (err) => {
        this.formError = this.extractMessage(err);
        this.saving = false;
      },
    });
  }

  private toLocalInput(d: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  private fromLocalInput(value: string): string {
    return new Date(value).toISOString();
  }

  private extractMessage(err: unknown): string {
    const e = err as { error?: { message?: string }; message?: string };
    return e?.error?.message ?? e?.message ?? 'Une erreur est survenue.';
  }
}
