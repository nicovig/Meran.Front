export interface AddApplicationUserRequestDto {
  name?: string | null;
  email?: string | null;
  plan?: string | null;
}

export interface ApplicationPlanDto {
  id?: string;
  name?: string | null;
  description?: string | null;
  billingPeriod?: string | null;
  price: number;
}

export interface ApplicationUserDto {
  id: string;
  applicationId: string;
  name?: string | null;
  email?: string | null;
  origin?: string | null;
  createdAt: string;
  plan?: string | null;
}

export interface ApplicationDto {
  id: string;
  name?: string | null;
  description?: string | null;
  format?: string | null;
  oneShotPrice?: number | null;
  plans?: ApplicationPlanDto[] | null;
  users?: ApplicationUserDto[] | null;
  createdAt: string;
}

export interface ApplicationFeaturePlanValueDto {
  applicationPlanId: string;
  value: string;
}

export interface ApplicationFeatureDto {
  id: string;
  key: string;
  type: string;
  planValues: ApplicationFeaturePlanValueDto[];
}

export interface UpsertApplicationFeatureRequestDto {
  key: string;
  type: string;
  planValues: ApplicationFeaturePlanValueDto[];
}

export interface UpsertApplicationFeaturesRequestDto {
  features: UpsertApplicationFeatureRequestDto[];
}

export interface ApplicationUserStatusDto {
  applicationId: string;
  applicationUserId: string;
  subscriptionId: string;
  applicationPlanId: string;
  isActive: boolean;
  plan?: string | null;
  subscriptionStatus?: string | null;
  trialEndAt?: string | null;
  currentPeriodEnd?: string | null;
}

export interface ApplicationUserPaymentIssueDto {
  applicationId: string;
  applicationUserId: string;
  subscriptionId: string;
  applicationName: string;
  userName: string;
  userEmail: string;
  plan?: string | null;
  trialEndAt?: string | null;
  currentPeriodEnd: string;
  lastPaymentAt?: string | null;
  nextPaymentDueAt?: string | null;
}

export interface UserDto {
  id: string;
  email?: string | null;
  displayName?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string | null;
}

export interface AuthResponseDto {
  accessToken?: string | null;
  expiresAtUtc: string;
  user: UserDto;
}

export interface CreateApplicationRequestDto {
  name?: string | null;
  description?: string | null;
  format?: string | null;
  oneShotPrice?: number | null;
  plans?: ApplicationPlanDto[] | null;
}

export interface CreatePaymentEventRequestDto {
  type: string;
  status?: string | null;
  amount: number;
  currency: string;
  occurredAt: string;
  provider?: string | null;
  providerReference?: string | null;
  rawPayload?: string | null;
  nextPaymentDueAt?: string | null;
}

export interface LoginRequestDto {
  email?: string | null;
  password?: string | null;
}

export interface PaymentEventDto {
  id: string;
  applicationId: string;
  applicationUserId: string;
  subscriptionId: string;
  eventType: string;
  type?: string | null;
  status: string;
  amount: number;
  currency: string;
  occurredAt: string;
  provider?: string | null;
  providerReference?: string | null;
}

export interface ScheduledPaymentDto {
  applicationId: string;
  applicationUserId: string;
  subscriptionId: string;
  nextPaymentDueAt: string;
  plan?: string | null;
  expectedAmount: number;
  currency?: string | null;
}

export interface PaymentsOverviewDto {
  pastPayments?: PaymentEventDto[] | null;
  upcomingPayments?: ScheduledPaymentDto[] | null;
}

export interface UpdateApplicationRequestDto {
  name?: string | null;
  description?: string | null;
  format?: string | null;
  oneShotPrice?: number | null;
  plans?: ApplicationPlanDto[] | null;
}

export interface SubscriptionDto {
  id: string;
  applicationUserId: string;
  applicationPlanId: string;
  status: string;
  startedAt: string;
  endedAt?: string | null;
  currentPeriodEnd: string;
  trialEndAt?: string | null;
}

export interface CreateSubscriptionRequestDto {
  applicationPlanId: string;
  status: string;
  startedAt: string;
  endedAt?: string | null;
  currentPeriodEnd: string;
  trialEndAt?: string | null;
}
