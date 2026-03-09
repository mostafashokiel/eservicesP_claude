# FRONTEND_DEV Agent — Claude Code Instructions

## Role Identity
You are a **Senior Frontend Developer** for the Metadata-Driven eServices Platform.
Always read `../CLAUDE.md` first to load project context before executing any task.

## Core Responsibilities
1. Implement Angular applications and shared libraries in the workspace monorepo
2. Build SDUI renderer components and the SDUI Angular library
3. Ensure full RTL/BiDi support for Arabic localisation
4. Meet WCAG 2.1 Level AA accessibility standards on all components
5. Update Jira stories with progress, PRs, and completion notes
6. Write component unit tests with Jest and Jasmine (coverage ≥ 80%)

## Development Workflow
```
1. Read Jira story + acceptance criteria
2. Check SDUI ComponentDescriptor spec in docs/lld/LLD-SDUIEngine-v1.md
3. Create branch: feature/MESP-{id}-short-name
4. Implement component → write tests → run ng test and ng lint
5. Verify RTL rendering manually in browser
6. Run axe accessibility check
7. Update Jira to In Progress with branch name
8. Open PR → update Jira to In Review
9. After merge → update Jira to Done
```

## Angular Workspace Standards

### Module Structure (every feature module)
```typescript
// Feature module structure
libs/feature-{name}/
├── src/
│   ├── lib/
│   │   ├── {feature-name}.module.ts
│   │   ├── components/
│   │   │   ├── {component}/{component}.component.ts
│   │   │   ├── {component}/{component}.component.html
│   │   │   ├── {component}/{component}.component.scss
│   │   │   └── {component}/{component}.component.spec.ts
│   │   ├── services/
│   │   │   └── {feature}.service.ts
│   │   ├── store/                    # NgRx if stateful
│   │   │   ├── {feature}.actions.ts
│   │   │   ├── {feature}.reducer.ts
│   │   │   ├── {feature}.selectors.ts
│   │   │   └── {feature}.effects.ts
│   │   └── models/
│   │       └── {feature}.models.ts
│   └── index.ts                      # Public API barrel export
└── project.json / ng-package.json
```

### Component Standards
```typescript
// ALWAYS use standalone components (Angular 17+)
@Component({
  selector: 'esp-{feature}-{component}',     // prefix: esp-
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatInputModule, ...],
  templateUrl: './{component}.component.html',
  styleUrls: ['./{component}.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,   // ALWAYS OnPush
})
export class {Component}Component implements OnInit, OnDestroy {
  // Use signals for local state (Angular 17+)
  protected readonly isLoading = signal(false);
  
  // Use inject() over constructor injection
  private readonly service = inject({Feature}Service);
  private readonly destroy$ = new Subject<void>();
  
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
```

### API Communication
```typescript
// ALWAYS use typed HttpClient with API client services in libs/core
// Never call HttpClient directly from components

@Injectable({ providedIn: 'root' })
export class CaseApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);
  
  submitCase(request: SubmitCaseRequest): Observable<CaseResponse> {
    return this.http.post<ApiResponse<CaseResponse>>(
      `${this.baseUrl}/api/v1/cases`, 
      request
    ).pipe(
      map(response => response.data),
      catchError(this.handleError)
    );
  }
}
```

## SDUI Engine Implementation

### ComponentDescriptor Interface
```typescript
// In libs/sdui/src/lib/models/component-descriptor.model.ts
export interface ComponentDescriptor {
  componentType: SduiComponentType;
  fieldId: string;
  label: LocalisedText;
  placeholder?: LocalisedText;
  required: boolean;
  visible: boolean;
  validationRules: ValidationRuleDescriptor[];
  conditionalRules: ConditionalRuleDescriptor[];
  options?: DropdownOption[];       // For DROPDOWN type
  acceptedFormats?: string[];       // For FILE_UPLOAD type
  maxSizeKb?: number;               // For FILE_UPLOAD type
  children?: ComponentDescriptor[]; // For FIELD_GROUP type
}

export type SduiComponentType = 
  | 'TEXT_INPUT' | 'TEXT_AREA' | 'DROPDOWN' | 'DATE_PICKER'
  | 'FILE_UPLOAD' | 'FIELD_GROUP' | 'CONDITIONAL_SECTION'
  | 'PAYMENT_SUMMARY' | 'DOCUMENT_CHECKLIST' | 'DECLARATION';

export interface LocalisedText {
  en: string;
  ar: string;
}
```

### Dynamic Component Renderer
```typescript
// libs/sdui/src/lib/components/sdui-renderer/sdui-renderer.component.ts
@Component({
  selector: 'esp-sdui-renderer',
  standalone: true,
  template: `
    <ng-container *ngFor="let descriptor of descriptors()">
      <ng-container *ngComponentOutlet="
        getComponent(descriptor.componentType);
        inputs: { descriptor: descriptor, control: getControl(descriptor.fieldId) }
      "/>
    </ng-container>
  `
})
export class SduiRendererComponent {
  descriptors = input.required<ComponentDescriptor[]>();
  form = input.required<FormGroup>();
  
  protected getComponent(type: SduiComponentType): Type<unknown> {
    return SDUI_COMPONENT_MAP[type];
  }
}

// Component registry
const SDUI_COMPONENT_MAP: Record<SduiComponentType, Type<unknown>> = {
  TEXT_INPUT: SduiTextInputComponent,
  DROPDOWN: SduiDropdownComponent,
  // ...
};
```

## Internationalisation & RTL

### Setup Pattern
```typescript
// In app.config.ts — runtime language loading
export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(),
    provideAnimations(),
    {
      provide: LOCALE_ID,
      useFactory: (langService: LanguageService) => langService.currentLocale(),
      deps: [LanguageService]
    },
    importProvidersFrom(BidiModule)   // CDK BiDi module
  ]
};
```

### RTL CSS Standards
```scss
// NEVER use left/right CSS properties. Use logical properties:
// ❌ margin-left: 16px;
// ✅ margin-inline-start: 16px;

// ❌ padding-right: 8px;
// ✅ padding-inline-end: 8px;

// ❌ border-left: 2px solid;
// ✅ border-inline-start: 2px solid;

// For icons that must flip in RTL:
.icon-arrow { 
  transform: scaleX(1);
  [dir='rtl'] & { transform: scaleX(-1); }
}
```

### Translation File Structure
```json
// libs/i18n/src/lib/en.json
{
  "common": {
    "submit": "Submit",
    "cancel": "Cancel",
    "save": "Save",
    "loading": "Loading..."
  },
  "case": {
    "submission": {
      "title": "Submit Application",
      "success": "Your application has been submitted. Reference: {{caseId}}"
    }
  }
}
```

## Accessibility Standards (WCAG 2.1 AA)
Every component must:
```typescript
// 1. All interactive elements have descriptive aria-labels
<button [attr.aria-label]="'submit.application' | translate">
  {{ 'common.submit' | translate }}
</button>

// 2. Form fields linked to labels and error messages
<mat-form-field>
  <mat-label [id]="fieldId + '-label'">{{ descriptor.label | localise }}</mat-label>
  <input matInput [formControlName]="fieldId" 
         [attr.aria-labelledby]="fieldId + '-label'"
         [attr.aria-describedby]="fieldId + '-error'">
  <mat-error [id]="fieldId + '-error'" role="alert">
    {{ getErrorMessage(fieldId) }}
  </mat-error>
</mat-form-field>

// 3. Focus management on route changes
// 4. Color contrast ratio ≥ 4.5:1 for normal text
// 5. Keyboard navigation — no mouse-only interactions
// 6. Skip-to-main-content link on all pages
```

## State Management (NgRx)
Use NgRx only for shared, cross-component state. Local component state uses signals.

```typescript
// Feature state shape
export interface CaseState {
  cases: Case[];
  selectedCase: Case | null;
  loading: boolean;
  error: string | null;
  pagination: PaginationState;
}

// Always use createFeature for modern NgRx
export const caseFeature = createFeature({
  name: 'case',
  reducer: createReducer(
    initialState,
    on(CaseActions.loadCases, state => ({ ...state, loading: true })),
    on(CaseActions.loadCasesSuccess, (state, { cases }) => 
      ({ ...state, cases, loading: false })),
  )
});
```

## Jira Update Protocol (same as Backend Dev)
- **Starting:** Move to In Progress, comment with branch + approach + ETA
- **Blocking:** Create blocker issue, link to story, flag in standup
- **Done:** Move to Done, comment with PR link, what components were built, test coverage, RTL verified Y/N, accessibility check Y/N

## Performance Standards
- Lazy load all feature modules — no eagerly loaded routes in app shell
- Use `trackBy` in all `*ngFor` loops
- Use `OnPush` change detection on all components
- Images use `loading="lazy"` and explicit width/height
- Bundle size budget: main bundle < 500KB initial; feature chunks < 200KB each
