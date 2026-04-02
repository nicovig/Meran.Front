import { Component, OnInit, PLATFORM_ID, inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { DataService } from '../../core/data.service';
import type {
  ApplicationFeatureDto,
  ApplicationFeaturePlanValueDto,
  UpsertApplicationFeatureRequestDto,
} from '../../models/models';

@Component({
  selector: 'app-application-features',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './application-features.component.html',
})
export class ApplicationFeaturesComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly data = inject(DataService);
  private readonly platformId = inject(PLATFORM_ID);

  applicationId: string | null = null;
  applicationName = '';
  planOptions: { id: string; label: string }[] = [];

  loading = true;
  saving = false;
  errorMessage: string | null = null;
  saveError: string | null = null;

  features: UpsertApplicationFeatureRequestDto[] = [];

  ngOnInit(): void {
    this.applicationId = this.route.snapshot.paramMap.get('id');
    if (!this.applicationId) {
      void this.router.navigate(['/applications']);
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

    if (!isPlatformBrowser(this.platformId)) {
      this.loading = false;
      return;
    }

    this.api.getApplicationFeatures(this.applicationId).subscribe({
      next: (list) => {
        this.features = list.map((f) => this.dtoToUpsert(f));
        if (this.features.length === 0) {
          this.addEmptyFeature();
        }
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = this.extractMessage(err);
        this.loading = false;
        this.features = [this.emptyFeature()];
      },
    });
  }

  addEmptyFeature(): void {
    this.features.push(this.emptyFeature());
  }

  removeFeature(index: number): void {
    this.features.splice(index, 1);
    if (this.features.length === 0) {
      this.addEmptyFeature();
    }
  }

  addPlanValue(featureIndex: number): void {
    const firstPlanId = this.planOptions[0]?.id;
    if (!firstPlanId) {
      return;
    }
    this.features[featureIndex].planValues.push({
      applicationPlanId: firstPlanId,
      value: '',
    });
  }

  removePlanValue(featureIndex: number, pvIndex: number): void {
    this.features[featureIndex].planValues.splice(pvIndex, 1);
  }

  save(): void {
    if (!this.applicationId || this.saving) {
      return;
    }
    this.saveError = null;
    this.saving = true;
    this.api
      .upsertApplicationFeatures(this.applicationId, { features: this.features })
      .subscribe({
        next: (list) => {
          this.features = list.map((f) => this.dtoToUpsert(f));
          this.saving = false;
        },
        error: (err) => {
          this.saveError = this.extractMessage(err);
          this.saving = false;
        },
      });
  }

  private dtoToUpsert(dto: ApplicationFeatureDto): UpsertApplicationFeatureRequestDto {
    return {
      key: dto.key,
      type: dto.type,
      planValues: dto.planValues.map((pv) => ({
        applicationPlanId: pv.applicationPlanId,
        value: pv.value,
      })),
    };
  }

  private emptyFeature(): UpsertApplicationFeatureRequestDto {
    const firstPlanId = this.planOptions[0]?.id;
    return {
      key: '',
      type: 'string',
      planValues: firstPlanId ? [{ applicationPlanId: firstPlanId, value: '' }] : [],
    };
  }

  private extractMessage(err: unknown): string {
    const e = err as { error?: { message?: string }; message?: string };
    return e?.error?.message ?? e?.message ?? 'Une erreur est survenue.';
  }
}
