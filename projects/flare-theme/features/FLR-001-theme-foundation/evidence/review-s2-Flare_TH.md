# Review: Flare\_TH

Before: pub\_TH.oml. After: Flare\_TH.s2.staged.oml.

**7 added, 0 removed, 0 recreated, 0 renamed, 1 changed.** 0 risks, 0 to look at. 0 new check findings (0 resolved).

> Logic bugs are not covered; 0 findings does not mean the code is correct.

## Risks

No production-rule risks found.

## Changes

### Screens and UI

- **theme Flare**: changed
  - style sheet changed (71845 -> 75307 characters, +3462)
  - Changed lines of theme Flare: style sheet:

    ```diff
      
      /* === 1. Fonts === */
    - /* pending: font files and hosting decision (open question Q5) */
    - 
    - /* === 2. Core tokens === */
    - :root {
    -   --gse-core-120d: #117fa7;
    -   --gse-core-azureBlue-100: #d5def7;
    -   --gse-core-azureBlue-200: #adbff0;
    -   --gse-core-azureBlue-300: #829ce5;
    -   --gse-core-azureBlue-400: #5476d5;
    -   --gse-core-azureBlue-500: #2954cb;
    -   --gse-core-azureBlue-600: #2143a2;
    -   --gse-core-azureBlue-700: #19327a;
    -   --gse-core-azureBlue-800: #102251;
    -   --gse-core-azureBlue-900: #0c193d;
    -   --gse-core-azureBlue-950: #081129;
    -   --gse-core-brand-10: #ff451a;
    -   --gse-core-chatBubble-10: #f5f6fa;
    -   --gse-core-chatBubble-20: #e6f4fa;
    -   --gse-core-chatBubble-30: #ffece8;
    -   --gse-core-chatBubble-40: #fff4dc;
    -   --gse-core-chatBubble-50: #eee3ff;
    -   --gse-core-coral-400: #ff9dad;
    -   --gse-core-coral-500: #ff7d92;
    -   --gse-core-coral-600: #ff5c77;
    -   --gse-core-coral-800: #993747;
    -   --gse-core-emerald-100: #cef0e6;
    -   --gse-core-emerald-200: #9de1cd;
    -   --gse-core-emerald-500: #09b581;
    -   --gse-core-emerald-700: #056d4d;
    -   --gse-core-emerald-800: #044834;
    -   --gse-core-genesysNavy-50: #f0f1f5;
    -   --gse-core-genesysNavy-100: #dfe3ec;
    -   --gse-core-genesysNavy-200: #bfc6d9;
    -   --gse-core-genesysNavy-300: #9faac6;
    -   --gse-core-genesysNavy-400: #808db2;
    -   --gse-core-genesysNavy-500: #596ea6;
    -   --gse-core-genesysNavy-600: #3d538f;
    -   --gse-core-genesysNavy-700: #263b73;
    -   --gse-core-genesysNavy-800: #152550;
    -   --gse-core-genesysNavy-900: #141c34;
    -   --gse-core-genesysOrange-200: #ffb5a3;
    -   --gse-core-genesysOrange-500: #ff451a;
    -   --gse-core-genesysOrange-600: #cc3715;
    -   --gse-core-genesysOrange-700: #992910;
    -   --gse-core-genesysOrange-800: #661c0a;
    -   --gse-core-haze-50: #f5f6fa;
    -   --gse-core-haze-100: #ebedf5;
    -   --gse-core-haze-150: #dce1ed;
    -   --gse-core-haze-200: #cad1e1;
    -   --gse-core-haze-300: #c1c6d4;
    -   --gse-core-haze-400: #b2b7c4;
    -   --gse-core-haze-500: #a3a8b5;
    -   --gse-core-haze-600: #848891;
    -   --gse-core-haze-700: #6a6d75;
    -   --gse-core-haze-800: #4f5157;
    -   --gse-core-haze-850: #3e4044;
    -   --gse-core-haze-900: #2a2a2e;
    -   --gse-core-haze-950: #1e1e21;
    -   --gse-core-honey-100: #fef4d8;
    -   --gse-core-honey-200: #fce9b2;
    -   --gse-core-honey-500: #f8c73e;
    -   --gse-core-honey-700: #9a7b25;
    -   --gse-core-honey-800: #6c5619;
    -   --gse-core-honey-900: #3d300c;
    -   --gse-core-island-50: #e6f4fa;
    -   --gse-core-island-100: #cdeaf5;
    -   --gse-core-island-200: #9fd6ea;
    -   --gse-core-island-300: #81cbe5;
    -   --gse-core-island-400: #53bee5;
    -   --gse-core-island-500: #28afe0;
    -   --gse-core-island-600: #1589b2;
    -   --gse-core-island-700: #056385;
    -   --gse-core-island-800: #04445c;
    -   --gse-core-island-900: #003447;
    -   --gse-core-island-950: #002533;
    -   --gse-core-jade-200: #cceee6;
    -   --gse-core-jade-600: #54c6ab;
    -   --gse-core-jade-800: #327767;
    -   --gse-core-mango-400: #ffdd96;
    -   --gse-core-mango-600: #ffc650;
    -   --gse-core-mango-900: #664f20;
    -   --gse-core-mineral-400: #9ac1e8;
    -   --gse-core-mineral-600: #5798d9;
    -   --gse-core-mineral-700: #467aae;
    -   --gse-core-mineral-800: #345b82;
    -   --gse-core-mineral-900: #233d57;
    -   --gse-core-pear-400: #c6dd98;
    -   --gse-core-pear-600: #a0c654;
    -   --gse-core-pear-800: #607732;
    -   --gse-core-pepper-100: #f9d3da;
    -   --gse-core-pepper-200: #f3a7b5;
    -   --gse-core-pepper-400: #e84e6a;
    -   --gse-core-pepper-500: #e22245;
    -   --gse-core-pepper-600: #b51b37;
    -   --gse-core-pepper-700: #881429;
    -   --gse-core-pepper-800: #5a0e1c;
    -   --gse-core-pepper-900: #440a15;
    -   --gse-core-plum-400: #cdacff;
    -   --gse-core-plum-600: #ac75ff;
    -   --gse-core-plum-700: #8a5ecc;
    -   --gse-core-plum-800: #674699;
    -   --gse-core-plum-950: #34234d;
    -   --gse-core-primary-40: #e7e9f9;
    -   --gse-core-primary-40d: #465066;
    -   --gse-core-primary-50d: #485675;
    -   --gse-core-primary-60d: #364a72;
    -   --gse-core-raspberry-400: #ef9ee1;
    -   --gse-core-raspberry-600: #e55ecd;
    -   --gse-core-raspberry-700: #b74ba4;
    -   --gse-core-raspberry-800: #89387b;
    -   --gse-core-transparent: rgba(0,0,0,0%);
    -   --gse-core-white: #ffffff;
    - }
    - 
    - /* === 3. Semantic colour, light === */
    - :root {
    -   --gse-semantic-background-interactive-primary-default: var(--gse-core-azureBlue-600);
    -   --gse-semantic-background-interactive-primary-hover: var(--gse-core-azureBlue-700);
    -   --gse-semantic-background-interactive-primary-active: var(--gse-core-azureBlue-800);
    -   --gse-semantic-background-interactive-secondary-default: var(--gse-core-primary-40);
    -   --gse-semantic-background-interactive-secondary-hover: var(--gse-core-azureBlue-100);
    -   --gse-semantic-background-interactive-secondary-active: var(--gse-core-azureBlue-200);
    -   --gse-semantic-background-interactive-tertiary-default: var(--gse-core-transparent);
    -   --gse-semantic-background-interactive-tertiary-hover: var(--gse-core-azureBlue-700);
    -   --gse-semantic-background-interactive-tertiary-active: var(--gse-core-azureBlue-800);
    -   --gse-semantic-background-interactive-ghost-default: var(--gse-core-transparent);
    -   --gse-semantic-background-interactive-ghost-hover: var(--gse-core-azureBlue-100);
    -   --gse-semantic-background-interactive-ghost-active: var(--gse-core-azureBlue-200);
    -   --gse-semantic-background-interactive-subtle-default: var(--gse-core-white);
    -   --gse-semantic-background-interactive-subtle-hover: var(--gse-core-azureBlue-100);
    -   --gse-semantic-background-interactive-subtle-active: var(--gse-core-azureBlue-200);
    -   --gse-semantic-background-interactive-danger-default: var(--gse-core-pepper-500);
    -   --gse-semantic-background-interactive-danger-hover: var(--gse-core-pepper-700);
    -   --gse-semantic-background-interactive-danger-active: var(--gse-core-pepper-900);
    -   --gse-semantic-background-container-page-default: var(--gse-core-white);
    -   --gse-semantic-background-container-page-tonalSubtle: var(--gse-core-haze-50);
    -   --gse-semantic-background-container-page-tonalMedium: var(--gse-core-haze-100);
    -   --gse-semantic-background-container-page-tonalHigh: var(--gse-core-azureBlue-100);
    -   --gse-semantic-background-container-elevated-default: var(--gse-core-white);
    -   --gse-semantic-background-container-elevated-hover: var(--gse-core-primary-40);
    -   --gse-semantic-background-container-elevated-active: var(--gse-core-azureBlue-200);
    -   --gse-semantic-background-container-elevated-error: var(--gse-core-pepper-200);
    -   --gse-semantic-background-container-elevated-header: var(--gse-core-haze-50);
    -   --gse-semantic-background-container-elevated-activeSubtle: var(--gse-core-azureBlue-100);
    -   --gse-semantic-background-container-highConstrast-default: var(--gse-core-haze-900);
    -   --gse-semantic-background-container-highConstrast-hover: var(--gse-core-azureBlue-950);
    -   --gse-semantic-background-container-highConstrast-active: var(--gse-core-azureBlue-900);
    -   --gse-semantic-background-container-chatBubble-agent: var(--gse-core-chatBubble-10);
    -   --gse-semantic-background-container-chatBubble-costumer: var(--gse-core-chatBubble-20);
    -   --gse-semantic-background-container-chatBubble-bot: var(--gse-core-chatBubble-30);
    -   --gse-semantic-background-container-chatBubble-public: var(--gse-core-chatBubble-40);
    -   --gse-semantic-background-container-chatBubble-digitalConsultation: var(--gse-core-chatBubble-50);
    -   --gse-semantic-background-formControl-textInput-track: var(--gse-core-white);
    -   --gse-semantic-background-formControl-clickInput-track: var(--gse-core-haze-300);
    -   --gse-semantic-background-formControl-clickInput-tonalMedium: var(--gse-core-pepper-200);
    -   --gse-semantic-background-formControl-clickInput-tonalSubtle: var(--gse-core-pepper-100);
    -   --gse-semantic-background-formControl-clickInput-tonalMediumVariant2: var(--gse-core-honey-200); /* name repeated on the source page without a group label */
    -   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant2: var(--gse-core-honey-100); /* name repeated on the source page without a group label */
    -   --gse-semantic-background-formControl-clickInput-tonalMediumVariant3: var(--gse-core-emerald-200); /* name repeated on the source page without a group label */
    -   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant3: var(--gse-core-emerald-100); /* name repeated on the source page without a group label */
    -   --gse-semantic-background-formControl-clickInput-tonalMediumVariant4: var(--gse-core-genesysNavy-100); /* name repeated on the source page without a group label */
    -   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant4: var(--gse-core-genesysNavy-50); /* name repeated on the source page without a group label */
    -   --gse-semantic-background-formControl-clickInput-tonalMediumVariant5: var(--gse-core-azureBlue-100); /* name repeated on the source page without a group label */
    -   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant5: var(--gse-core-azureBlue-100); /* name repeated on the source page without a group label */
    -   --gse-semantic-background-system-status-available: var(--gse-core-emerald-500);
    -   --gse-semantic-background-system-status-busy: var(--gse-core-pepper-500);
    -   --gse-semantic-background-system-status-away: var(--gse-core-honey-500);
    -   --gse-semantic-background-system-status-onQueue: var(--gse-core-azureBlue-600);
    -   --gse-semantic-background-system-status-offline: var(--gse-core-haze-600);
    -   --gse-semantic-background-system-status-outOfOffice: var(--gse-core-raspberry-700);
    -   --gse-semantic-background-system-status-notification: var(--gse-core-genesysOrange-500);
    -   --gse-semantic-background-system-status-availableReduced: #9de1cd;
    -   --gse-semantic-background-system-status-busyReduced: #f4a7b5;
    -   --gse-semantic-background-system-status-awayReduced: #fce9b2;
    -   --gse-semantic-background-system-status-onQueueReduced: #a6b4da;
    -   --gse-semantic-background-system-status-offlineReduced: #cecfd3;
    -   --gse-semantic-background-system-status-outOfOfficeReduced: #e2b7db;
    -   --gse-semantic-background-system-status-availableReducedVariant2: #9de1cd; /* name repeated on the source page without a group label */
    -   --gse-semantic-background-system-status-busyReducedVariant2: #f4a7b5; /* name repeated on the source page without a group label */
    -   --gse-semantic-background-system-status-awayReducedVariant2: #fce9b2; /* name repeated on the source page without a group label */
    -   --gse-semantic-background-system-status-onQueueReducedVariant2: #a6b4da; /* name repeated on the source page without a group label */
    -   --gse-semantic-background-system-status-offlineReducedVariant2: #cecfd3; /* name repeated on the source page without a group label */
    -   --gse-semantic-background-system-status-outOfOfficeReducedVariant2: #e2b7db; /* name repeated on the source page without a group label */
    -   --gse-semantic-background-system-progressAndLoading-default: var(--gse-core-azureBlue-100);
    -   --gse-semantic-background-system-progressAndLoading-progressed: var(--gse-core-azureBlue-600);
    -   --gse-semantic-background-system-customAccents-bold-accent1: var(--gse-core-genesysNavy-700);
    -   --gse-semantic-background-system-customAccents-bold-accent2: var(--gse-core-genesysNavy-500);
    -   --gse-semantic-background-system-customAccents-bold-accent3: var(--gse-core-jade-600);
    -   --gse-semantic-background-system-customAccents-bold-accent4: var(--gse-core-island-700);
    -   --gse-semantic-background-system-customAccents-bold-accent5: var(--gse-core-pear-800);
    -   --gse-semantic-background-system-customAccents-bold-accent6: var(--gse-core-mineral-700);
    -   --gse-semantic-background-system-customAccents-bold-accent7: var(--gse-core-plum-700);
    -   --gse-semantic-background-system-customAccents-bold-accent8: var(--gse-core-raspberry-800);
    -   --gse-semantic-background-system-customAccents-bold-accent9: var(--gse-core-coral-600);
    -   --gse-semantic-background-system-customAccents-bold-accent10: var(--gse-core-genesysOrange-700);
    -   --gse-semantic-background-system-customAccents-bold-accent11: var(--gse-core-mango-600);
    -   --gse-semantic-background-system-customAccents-bold-accent12: var(--gse-core-island-300);
    -   --gse-semantic-background-system-customAccents-bold-accent13: var(--gse-core-mineral-600);
    -   --gse-semantic-background-system-customAccents-subtle-accent1: var(--gse-core-genesysNavy-300);
    -   --gse-semantic-background-system-customAccents-subtle-accent2: var(--gse-core-haze-400);
    -   --gse-semantic-background-system-customAccents-subtle-accent3: var(--gse-core-jade-200);
    -   --gse-semantic-background-system-customAccents-subtle-accent4: var(--gse-core-island-300);
    -   --gse-semantic-background-system-customAccents-subtle-accent5: var(--gse-core-pear-400);
    -   --gse-semantic-background-system-customAccents-subtle-accent6: var(--gse-core-mineral-400);
    -   --gse-semantic-background-system-customAccents-subtle-accent7: var(--gse-core-plum-400);
    -   --gse-semantic-background-system-customAccents-subtle-accent8: var(--gse-core-raspberry-400);
    -   --gse-semantic-background-system-customAccents-subtle-accent9: var(--gse-core-coral-400);
    -   --gse-semantic-background-system-customAccents-subtle-accent10: var(--gse-core-genesysOrange-200);
    -   --gse-semantic-background-system-customAccents-subtle-accent11: var(--gse-core-mango-400);
    -   --gse-semantic-foreground-container-highEmphasis: var(--gse-core-haze-900);
    -   --gse-semantic-foreground-container-midEmphasis: var(--gse-core-haze-800);
    -   --gse-semantic-foreground-container-lowEmphasis: var(--gse-core-haze-700);
    -   --gse-semantic-foreground-interactive-link-default: var(--gse-core-azureBlue-600);
    -   --gse-semantic-foreground-interactive-link-active: var(--gse-core-azureBlue-800);
    -   --gse-semantic-foreground-interactive-link-hover: var(--gse-core-azureBlue-700);
    -   --gse-semantic-foreground-interactive-link-visited: var(--gse-core-genesysNavy-600);
    -   --gse-semantic-foreground-container-highContrast-highEmphasis: var(--gse-core-white);
    -   --gse-semantic-foreground-container-highContrast-midEmphasis: var(--gse-core-haze-150);
    -   --gse-semantic-foreground-container-highContrast-lowEmphasis: var(--gse-core-haze-300);
    -   --gse-semantic-foreground-container-highContrast-brand: var(--gse-core-brand-10);
    -   --gse-semantic-foreground-interactive-primary-default: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-primary-active: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-primary-hover: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-secondary-default: var(--gse-core-azureBlue-600);
    -   --gse-semantic-foreground-interactive-secondary-active: var(--gse-core-azureBlue-800);
    -   --gse-semantic-foreground-interactive-secondary-hover: var(--gse-core-azureBlue-700);
    -   --gse-semantic-foreground-interactive-tertiary-default: var(--gse-core-azureBlue-600);
    -   --gse-semantic-foreground-interactive-tertiary-active: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-tertiary-hover: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-ghost-default: var(--gse-core-azureBlue-600);
    -   --gse-semantic-foreground-interactive-ghost-active: var(--gse-core-azureBlue-800);
    -   --gse-semantic-foreground-interactive-ghost-hover: var(--gse-core-azureBlue-700);
    -   --gse-semantic-foreground-interactive-subtle-default: var(--gse-core-haze-800);
    -   --gse-semantic-foreground-interactive-subtle-active: var(--gse-core-haze-900);
    -   --gse-semantic-foreground-interactive-subtle-hover: var(--gse-core-haze-850);
    -   --gse-semantic-foreground-interactive-danger-default: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-danger-active: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-danger-hover: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-indicator-default: var(--gse-core-azureBlue-400);
    -   --gse-semantic-foreground-formControl-textInput-placeholder: var(--gse-core-haze-700);
    -   --gse-semantic-foreground-formControl-textInput-populated: var(--gse-core-haze-900);
    -   --gse-semantic-foreground-formControl-textInput-icon: var(--gse-core-haze-700);
    -   --gse-semantic-foreground-formControl-clickInput-enabled: var(--gse-core-haze-500);
    -   --gse-semantic-foreground-formControl-clickInput-selected: var(--gse-core-azureBlue-600);
    -   --gse-semantic-foreground-formControl-clickInput-hover: var(--gse-core-azureBlue-700);
    -   --gse-semantic-foreground-formControl-clickInput-active: var(--gse-core-azureBlue-800);
    -   --gse-semantic-foreground-formControl-clickInput-error: var(--gse-core-pepper-600);
    -   --gse-semantic-foreground-formControl-label-default: var(--gse-core-haze-900);
    -   --gse-semantic-foreground-formControl-label-requiredAccent: var(--gse-core-pepper-600);
    -   --gse-semantic-foreground-formControl-label-optionalAccent: var(--gse-core-haze-800);
    -   --gse-semantic-foreground-formControl-label-tooltip: var(--gse-core-haze-800);
    -   --gse-semantic-foreground-formControl-helpText-default: var(--gse-core-haze-700);
    -   --gse-semantic-foreground-formControl-helpText-error: var(--gse-core-pepper-600);
    -   --gse-semantic-foreground-system-info-highEmphasis: var(--gse-core-haze-900);
    -   --gse-semantic-foreground-system-info-accent: var(--gse-core-genesysNavy-600);
    -   --gse-semantic-foreground-system-success-highEmphasis: var(--gse-core-haze-900);
    -   --gse-semantic-foreground-system-success-accent: var(--gse-core-emerald-700);
    -   --gse-semantic-foreground-system-warning-highEmphasis: var(--gse-core-haze-900);
    -   --gse-semantic-foreground-system-warning-accent: var(--gse-core-honey-700);
    -   --gse-semantic-foreground-system-error-highEmphasis: var(--gse-core-haze-900);
    -   --gse-semantic-foreground-system-error-accent: var(--gse-core-pepper-600);
    -   --gse-semantic-foreground-system-customAccents-light: var(--gse-core-white);
    -   --gse-semantic-border-container-edges-highEmphasis: var(--gse-core-haze-850);
    -   --gse-semantic-border-container-edges-hover: var(--gse-core-azureBlue-400);
    -   --gse-semantic-border-container-edges-enabled: var(--gse-core-azureBlue-600);
    -   --gse-semantic-border-container-edges-active: var(--gse-core-azureBlue-700);
    -   --gse-semantic-border-container-edges-default: var(--gse-core-haze-300);
    -   --gse-semantic-border-container-edges-error: var(--gse-core-pepper-500);
    -   --gse-semantic-border-container-edges-defaultLight: var(--gse-core-genesysNavy-200);
    -   --gse-semantic-border-container-edges-lowEmphasis: var(--gse-core-haze-700);
    -   --gse-semantic-border-container-edges-midEmphasis: var(--gse-core-azureBlue-300);
    -   --gse-semantic-border-container-edges-dataTable-default: var(--gse-core-haze-200);
    -   --gse-semantic-border-container-edges-dataTable-divider: var(--gse-core-haze-150);
    -   --gse-semantic-border-interactive-primary-divider: var(--gse-core-white);
    -   --gse-semantic-border-interactive-secondary-divider: var(--gse-core-white);
    -   --gse-semantic-border-interactive-tertiary-divider: var(--gse-core-azureBlue-600);
    -   --gse-semantic-border-interactive-danger-divider: var(--gse-core-white);
    -   --gse-semantic-border-container-highConstrast-default: var(--gse-core-haze-700);
    -   --gse-semantic-border-container-highConstrast-enabled: var(--gse-core-azureBlue-600);
    -   --gse-semantic-border-container-highConstrast-hover: var(--gse-core-azureBlue-800);
    -   --gse-semantic-border-container-highConstrast-active: var(--gse-core-azureBlue-700);
    -   --gse-semantic-border-formControl-textInput-default: var(--gse-core-haze-500);
    -   --gse-semantic-border-formControl-textInput-hover: var(--gse-core-azureBlue-700);
    -   --gse-semantic-border-formControl-textInput-active: var(--gse-core-azureBlue-800);
    -   --gse-semantic-border-formControl-textInput-error: var(--gse-core-pepper-500);
    -   --gse-semantic-border-system-info: var(--gse-core-genesysNavy-200);
    -   --gse-semantic-border-system-warning: var(--gse-core-honey-200);
    -   --gse-semantic-border-system-success: var(--gse-core-emerald-200);
    -   --gse-semantic-border-system-error: var(--gse-core-pepper-200);
    -   --gse-semantic-border-system-primary: var(--gse-core-azureBlue-300);
    -   --gse-semantic-charts-categoricalData-subtle-default: var(--gse-core-haze-200);
    -   --gse-semantic-charts-categoricalData-category2-default: var(--gse-core-mineral-600);
    -   --gse-semantic-charts-categoricalData-category2-shading: #abcbec;
    -   --gse-semantic-charts-categoricalData-category8-default: var(--gse-core-pear-400);
    -   --gse-semantic-charts-categoricalData-category8-shading: #e2eecb;
    -   --gse-semantic-charts-categoricalData-category1-default: var(--gse-core-island-700);
    -   --gse-semantic-charts-categoricalData-category1-shading: #82b1c2;
    -   --gse-semantic-charts-categoricalData-category10-default: var(--gse-core-genesysNavy-700);
    -   --gse-semantic-charts-categoricalData-category10-shading: #939db9;
    -   --gse-semantic-charts-categoricalData-category9-default: var(--gse-core-jade-600);
    -   --gse-semantic-charts-categoricalData-category9-shading: #aae2d5;
    -   --gse-semantic-charts-categoricalData-category6-default: var(--gse-core-genesysOrange-200);
    -   --gse-semantic-charts-categoricalData-category6-shading: #ffdad1;
    -   --gse-semantic-charts-categoricalData-category4-default: var(--gse-core-raspberry-800);
    -   --gse-semantic-charts-categoricalData-category4-shading: #c49cbd;
    -   --gse-semantic-charts-categoricalData-category5-default: var(--gse-core-coral-600);
    -   --gse-semantic-charts-categoricalData-category5-shading: #ffadbb;
    -   --gse-semantic-charts-categoricalData-category3-default: var(--gse-core-plum-600);
    -   --gse-semantic-charts-categoricalData-category3-shading: #d5baff;
    -   --gse-semantic-charts-categoricalData-category7-default: var(--gse-core-mango-600);
    -   --gse-semantic-charts-categoricalData-category7-shading: #ffe2a8;
    -   --gse-semantic-charts-numericalData-singleColor-level1: var(--gse-core-island-100);
    -   --gse-semantic-charts-numericalData-singleColor-level2: var(--gse-core-island-200);
    -   --gse-semantic-charts-numericalData-singleColor-level3: var(--gse-core-island-300);
    -   --gse-semantic-charts-numericalData-singleColor-level4: var(--gse-core-island-400);
    -   --gse-semantic-charts-numericalData-singleColor-level5: var(--gse-core-island-500);
    -   --gse-semantic-charts-numericalData-singleColor-level6: var(--gse-core-island-600);
    -   --gse-semantic-charts-numericalData-singleColor-level7: var(--gse-core-island-700);
    -   --gse-semantic-charts-numericalData-singleColor-level8: var(--gse-core-island-800);
    -   --gse-semantic-charts-numericalData-singleColor-level9: var(--gse-core-island-950);
    -   --gse-semantic-charts-numericalData-singleColor-level10: #052a38;
    -   --gse-semantic-charts-numericalData-multiColor-green: var(--gse-core-island-300);
    -   --gse-semantic-charts-numericalData-multiColor-red: var(--gse-core-coral-400);
    - }
    - 
    - /* === 4. Semantic colour, dark === */
    - [flare-mode="dark"] {
    -   --gse-semantic-background-interactive-secondary-default: var(--gse-core-primary-40d);
    -   --gse-semantic-background-interactive-secondary-hover: var(--gse-core-primary-50d);
    -   --gse-semantic-background-interactive-secondary-active: var(--gse-core-primary-60d);
    -   --gse-semantic-background-interactive-ghost-hover: var(--gse-core-primary-50d);
    -   --gse-semantic-background-interactive-ghost-active: var(--gse-core-primary-60d);
    -   --gse-semantic-background-interactive-subtle-default: #131315;
    -   --gse-semantic-background-interactive-subtle-hover: var(--gse-core-primary-50d);
    -   --gse-semantic-background-interactive-subtle-active: var(--gse-core-primary-60d);
    -   --gse-semantic-background-interactive-danger-default: var(--gse-core-pepper-700);
    -   --gse-semantic-background-interactive-danger-hover: var(--gse-core-pepper-500);
    -   --gse-semantic-background-container-page-default: var(--gse-core-haze-900);
    -   --gse-semantic-background-container-page-tonalSubtle: var(--gse-core-haze-950);
    -   --gse-semantic-background-container-page-tonalMedium: #131315;
    -   --gse-semantic-background-container-page-tonalHigh: var(--gse-core-primary-50d);
    -   --gse-semantic-background-container-elevated-default: var(--gse-core-haze-900);
    -   --gse-semantic-background-container-elevated-hover: var(--gse-core-primary-40d);
    -   --gse-semantic-background-container-elevated-active: var(--gse-core-primary-50d);
    -   --gse-semantic-background-container-elevated-error: var(--gse-core-pepper-900);
    -   --gse-semantic-background-container-elevated-header: var(--gse-core-haze-850);
    -   --gse-semantic-background-container-elevated-activeSubtle: var(--gse-core-primary-50d);
    -   --gse-semantic-background-container-highConstrast-default: var(--gse-core-white);
    -   --gse-semantic-background-container-highConstrast-hover: var(--gse-core-azureBlue-100);
    -   --gse-semantic-background-container-highConstrast-active: var(--gse-core-azureBlue-200);
    -   --gse-semantic-background-formControl-textInput-track: var(--gse-core-haze-950);
    -   --gse-semantic-background-formControl-clickInput-track: var(--gse-core-haze-600);
    -   --gse-semantic-background-formControl-clickInput-tonalMedium: var(--gse-core-pepper-900);
    -   --gse-semantic-background-formControl-clickInput-tonalSubtle: #2d070e;
    -   --gse-semantic-background-formControl-clickInput-tonalMediumVariant2: var(--gse-core-honey-800);
    -   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant2: var(--gse-core-honey-900);
    -   --gse-semantic-background-formControl-clickInput-tonalMediumVariant3: var(--gse-core-emerald-800);
    -   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant3: #02241a;
    -   --gse-semantic-background-formControl-clickInput-tonalMediumVariant4: var(--gse-core-genesysNavy-700);
    -   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant4: var(--gse-core-genesysNavy-900);
    -   --gse-semantic-background-formControl-clickInput-tonalMediumVariant5: var(--gse-core-azureBlue-800);
    -   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant5: var(--gse-core-azureBlue-800);
    -   --gse-semantic-background-system-status-onQueue: var(--gse-core-azureBlue-500);
    -   --gse-semantic-background-system-status-availableReducedVariant2: #1d624f;
    -   --gse-semantic-background-system-status-busyReducedVariant2: #742737;
    -   --gse-semantic-background-system-status-awayReducedVariant2: #7c6934;
    -   --gse-semantic-background-system-status-onQueueReducedVariant2: #2a3b6d;
    -   --gse-semantic-background-system-status-offlineReducedVariant2: #4e5056;
    -   --gse-semantic-background-system-status-outOfOfficeReducedVariant2: #62375d;
    -   --gse-semantic-background-system-progressAndLoading-default: var(--gse-core-primary-40d);
    -   --gse-semantic-background-system-progressAndLoading-progressed: var(--gse-core-azureBlue-400);
    -   --gse-semantic-background-system-customAccents-bold-accent1: var(--gse-core-genesysNavy-600);
    -   --gse-semantic-background-system-customAccents-bold-accent2: var(--gse-core-haze-700);
    -   --gse-semantic-background-system-customAccents-bold-accent3: var(--gse-core-jade-800);
    -   --gse-semantic-background-system-customAccents-bold-accent6: var(--gse-core-mineral-900);
    -   --gse-semantic-background-system-customAccents-bold-accent7: var(--gse-core-plum-800);
    -   --gse-semantic-background-system-customAccents-bold-accent9: var(--gse-core-coral-800);
    -   --gse-semantic-background-system-customAccents-bold-accent11: var(--gse-core-mango-900);
    -   --gse-semantic-background-system-customAccents-bold-accent12: var(--gse-core-120d);
    -   --gse-semantic-background-system-customAccents-bold-accent13: var(--gse-core-mineral-800);
    -   --gse-semantic-background-system-customAccents-subtle-accent1: var(--gse-core-genesysNavy-800);
    -   --gse-semantic-background-system-customAccents-subtle-accent2: var(--gse-core-haze-850);
    -   --gse-semantic-background-system-customAccents-subtle-accent3: #193b33;
    -   --gse-semantic-background-system-customAccents-subtle-accent4: var(--gse-core-island-900);
    -   --gse-semantic-background-system-customAccents-subtle-accent5: #303b19;
    -   --gse-semantic-background-system-customAccents-subtle-accent6: #1a2e41;
    -   --gse-semantic-background-system-customAccents-subtle-accent7: var(--gse-core-plum-950);
    -   --gse-semantic-background-system-customAccents-subtle-accent8: #451c3e;
    -   --gse-semantic-background-system-customAccents-subtle-accent9: #4d1c24;
    -   --gse-semantic-background-system-customAccents-subtle-accent10: var(--gse-core-genesysOrange-800);
    -   --gse-semantic-background-system-customAccents-subtle-accent11: #4d3b18;
    -   --gse-semantic-foreground-container-highEmphasis: var(--gse-core-white);
    -   --gse-semantic-foreground-container-midEmphasis: var(--gse-core-haze-400);
    -   --gse-semantic-foreground-container-lowEmphasis: var(--gse-core-haze-300);
    -   --gse-semantic-foreground-interactive-link-default: var(--gse-core-azureBlue-300);
    -   --gse-semantic-foreground-interactive-link-active: var(--gse-core-azureBlue-100);
    -   --gse-semantic-foreground-interactive-link-hover: var(--gse-core-azureBlue-200);
    -   --gse-semantic-foreground-interactive-link-visited: var(--gse-core-genesysNavy-400);
    -   --gse-semantic-foreground-container-highContrast-highEmphasis: var(--gse-core-haze-950);
    -   --gse-semantic-foreground-container-highContrast-midEmphasis: var(--gse-core-haze-850);
    -   --gse-semantic-foreground-container-highContrast-lowEmphasis: var(--gse-core-haze-800);
    -   --gse-semantic-foreground-interactive-secondary-default: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-secondary-active: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-secondary-hover: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-tertiary-default: var(--gse-core-azureBlue-200);
    -   --gse-semantic-foreground-interactive-tertiary-hover: var(--gse-core-azureBlue-100);
    -   --gse-semantic-foreground-interactive-ghost-default: var(--gse-core-azureBlue-200);
    -   --gse-semantic-foreground-interactive-ghost-active: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-ghost-hover: var(--gse-core-azureBlue-100);
    -   --gse-semantic-foreground-interactive-subtle-default: var(--gse-core-haze-400);
    -   --gse-semantic-foreground-interactive-subtle-active: var(--gse-core-white);
    -   --gse-semantic-foreground-interactive-subtle-hover: var(--gse-core-haze-200);
    -   --gse-semantic-foreground-formControl-textInput-placeholder: var(--gse-core-haze-300);
    -   --gse-semantic-foreground-formControl-textInput-populated: var(--gse-core-white);
    -   --gse-semantic-foreground-formControl-textInput-icon: var(--gse-core-haze-300);
    -   --gse-semantic-foreground-formControl-clickInput-enabled: var(--gse-core-haze-600);
    -   --gse-semantic-foreground-formControl-clickInput-selected: var(--gse-core-azureBlue-400);
    -   --gse-semantic-foreground-formControl-clickInput-hover: var(--gse-core-azureBlue-300);
    -   --gse-semantic-foreground-formControl-clickInput-active: var(--gse-core-azureBlue-200);
    -   --gse-semantic-foreground-formControl-clickInput-error: var(--gse-core-pepper-400);
    -   --gse-semantic-foreground-formControl-label-default: var(--gse-core-white);
    -   --gse-semantic-foreground-formControl-label-requiredAccent: var(--gse-core-pepper-400);
    -   --gse-semantic-foreground-formControl-label-optionalAccent: var(--gse-core-haze-400);
    -   --gse-semantic-foreground-formControl-label-tooltip: var(--gse-core-haze-400);
    -   --gse-semantic-foreground-formControl-helpText-default: var(--gse-core-haze-300);
    -   --gse-semantic-foreground-formControl-helpText-error: var(--gse-core-pepper-400);
    -   --gse-semantic-foreground-system-info-highEmphasis: var(--gse-core-white);
    -   --gse-semantic-foreground-system-info-accent: var(--gse-core-genesysNavy-500);
    -   --gse-semantic-foreground-system-success-highEmphasis: var(--gse-core-white);
    -   --gse-semantic-foreground-system-success-accent: var(--gse-core-emerald-500);
    -   --gse-semantic-foreground-system-warning-highEmphasis: var(--gse-core-white);
    -   --gse-semantic-foreground-system-warning-accent: var(--gse-core-honey-500);
    -   --gse-semantic-foreground-system-error-highEmphasis: var(--gse-core-white);
    -   --gse-semantic-foreground-system-error-accent: var(--gse-core-pepper-400);
    -   --gse-semantic-border-container-edges-highEmphasis: var(--gse-core-haze-200);
    -   --gse-semantic-border-container-edges-hover: var(--gse-core-azureBlue-500);
    -   --gse-semantic-border-container-edges-active: var(--gse-core-azureBlue-400);
    -   --gse-semantic-border-container-edges-default: var(--gse-core-haze-800);
    -   --gse-semantic-border-container-edges-error: var(--gse-core-pepper-700);
    -   --gse-semantic-border-container-edges-defaultLight: #ffffff;
    -   --gse-semantic-border-container-edges-dataTable-default: var(--gse-core-haze-850);
    -   --gse-semantic-border-container-edges-dataTable-divider: var(--gse-core-haze-800);
    -   --gse-semantic-border-interactive-primary-divider: var(--gse-core-haze-950);
    -   --gse-semantic-border-interactive-secondary-divider: var(--gse-core-haze-950);
    -   --gse-semantic-border-interactive-tertiary-divider: var(--gse-core-azureBlue-200);
    -   --gse-semantic-border-interactive-danger-divider: var(--gse-core-haze-950);
    -   --gse-semantic-border-container-highConstrast-default: var(--gse-core-haze-300);
    -   --gse-semantic-border-container-highConstrast-hover: var(--gse-core-azureBlue-700);
    -   --gse-semantic-border-container-highConstrast-active: var(--gse-core-azureBlue-400);
    -   --gse-semantic-border-formControl-textInput-default: var(--gse-core-haze-600);
    -   --gse-semantic-border-formControl-textInput-hover: var(--gse-core-azureBlue-300);
    -   --gse-semantic-border-formControl-textInput-active: var(--gse-core-azureBlue-200);
    -   --gse-semantic-border-system-info: var(--gse-core-genesysNavy-700);
    -   --gse-semantic-border-system-warning: var(--gse-core-honey-800);
    -   --gse-semantic-border-system-success: var(--gse-core-emerald-800);
    -   --gse-semantic-border-system-error: var(--gse-core-pepper-800);
    -   --gse-semantic-border-system-primary: var(--gse-core-azureBlue-800);
    -   --gse-semantic-charts-categoricalData-subtle-default: var(--gse-core-haze-600);
    -   --gse-semantic-charts-categoricalData-category2-default: var(--gse-core-mineral-700);
    -   --gse-semantic-charts-categoricalData-category2-shading: #3e6389;
    -   --gse-semantic-charts-categoricalData-category8-default: var(--gse-core-pear-600);
    -   --gse-semantic-charts-categoricalData-category8-shading: #7e9949;
    -   --gse-semantic-charts-categoricalData-category1-default: var(--gse-core-island-400);
    -   --gse-semantic-charts-categoricalData-category1-shading: #4793b0;
    -   --gse-semantic-charts-categoricalData-category10-default: var(--gse-core-genesysNavy-600);
    -   --gse-semantic-charts-categoricalData-category10-shading: #384773;
    -   --gse-semantic-charts-categoricalData-category9-shading: #489987;
    -   --gse-semantic-charts-categoricalData-category6-default: var(--gse-core-genesysOrange-600);
    -   --gse-semantic-charts-categoricalData-category6-shading: #9d331c;
    -   --gse-semantic-charts-categoricalData-category4-default: var(--gse-core-raspberry-600);
    -   --gse-semantic-charts-categoricalData-category4-shading: #af4f9f;
    -   --gse-semantic-charts-categoricalData-category5-shading: #c14e62;
    -   --gse-semantic-charts-categoricalData-category3-shading: #865fc2;
    -   --gse-semantic-charts-categoricalData-category7-shading: #c19946;
    -   --gse-semantic-charts-numericalData-singleColor-level1: var(--gse-core-island-50);
    -   --gse-semantic-charts-numericalData-singleColor-level2: var(--gse-core-island-100);
    -   --gse-semantic-charts-numericalData-singleColor-level3: var(--gse-core-island-200);
    -   --gse-semantic-charts-numericalData-singleColor-level4: var(--gse-core-island-300);
    -   --gse-semantic-charts-numericalData-singleColor-level5: var(--gse-core-island-400);
    -   --gse-semantic-charts-numericalData-singleColor-level6: var(--gse-core-island-500);
    -   --gse-semantic-charts-numericalData-singleColor-level7: var(--gse-core-island-600);
    -   --gse-semantic-charts-numericalData-singleColor-level8: var(--gse-core-island-700);
    -   --gse-semantic-charts-numericalData-singleColor-level9: var(--gse-core-island-800);
    -   --gse-semantic-charts-numericalData-singleColor-level10: var(--gse-core-island-900);
    -   --gse-semantic-charts-numericalData-multiColor-green: var(--gse-core-island-400);
    -   --gse-semantic-charts-numericalData-multiColor-red: var(--gse-core-coral-500);
    - }
    - 
    - /* === 5. Scales === */
    - :root {
    -   /* typography (B-foundations §2.2) */
    -   --gse-semantic-heading-xl-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-heading-xl-bold-fontWeight: 700; /* name derived by the documented rule */
    -   --gse-semantic-heading-xl-bold-fontSize: 36px; /* name derived by the documented rule */
    -   --gse-semantic-heading-xl-bold-lineHeight: 44px; /* name derived by the documented rule */
    -   --gse-semantic-heading-xl-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-heading-xl-semiBold-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-heading-xl-semiBold-fontSize: 36px; /* name derived by the documented rule */
    -   --gse-semantic-heading-xl-semiBold-lineHeight: 44px; /* name derived by the documented rule */
    -   --gse-semantic-heading-lg-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-heading-lg-bold-fontWeight: 700; /* name derived by the documented rule */
    -   --gse-semantic-heading-lg-bold-fontSize: 24px; /* name derived by the documented rule */
    -   --gse-semantic-heading-lg-bold-lineHeight: 32px; /* name derived by the documented rule */
    -   --gse-semantic-heading-lg-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-heading-lg-semiBold-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-heading-lg-semiBold-fontSize: 24px; /* name derived by the documented rule */
    -   --gse-semantic-heading-lg-semiBold-lineHeight: 32px; /* name derived by the documented rule */
    -   --gse-semantic-heading-md-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-heading-md-bold-fontWeight: 700; /* name derived by the documented rule */
    -   --gse-semantic-heading-md-bold-fontSize: 18px; /* name derived by the documented rule */
    -   --gse-semantic-heading-md-bold-lineHeight: 27px; /* name derived by the documented rule */
    -   --gse-semantic-heading-md-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-heading-md-semiBold-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-heading-md-semiBold-fontSize: 18px; /* name derived by the documented rule */
    -   --gse-semantic-heading-md-semiBold-lineHeight: 27px; /* name derived by the documented rule */
    -   --gse-semantic-heading-sm-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-heading-sm-bold-fontWeight: 700; /* name derived by the documented rule */
    -   --gse-semantic-heading-sm-bold-fontSize: 16px; /* name derived by the documented rule */
    -   --gse-semantic-heading-sm-bold-lineHeight: 24px; /* name derived by the documented rule */
    -   --gse-semantic-heading-sm-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-heading-sm-semiBold-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-heading-sm-semiBold-fontSize: 16px; /* name derived by the documented rule */
    -   --gse-semantic-heading-sm-semiBold-lineHeight: 24px; /* name derived by the documented rule */
    -   --gse-semantic-heading-xs-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-heading-xs-bold-fontWeight: 700; /* name derived by the documented rule */
    -   --gse-semantic-heading-xs-bold-fontSize: 14px; /* name derived by the documented rule */
    -   --gse-semantic-heading-xs-bold-lineHeight: 24px; /* name derived by the documented rule */
    -   --gse-semantic-heading-xs-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-heading-xs-semiBold-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-heading-xs-semiBold-fontSize: 14px; /* name derived by the documented rule */
    -   --gse-semantic-heading-xs-semiBold-lineHeight: 24px; /* name derived by the documented rule */
    -   --gse-semantic-heading-overline-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-heading-overline-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-heading-overline-fontSize: 12px; /* name derived by the documented rule */
    -   --gse-semantic-heading-overline-lineHeight: 16px; /* name derived by the documented rule */
    -   --gse-semantic-subheading-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-subheading-bold-fontWeight: 700; /* name derived by the documented rule */
    -   --gse-semantic-subheading-bold-fontSize: 14px; /* name derived by the documented rule */
    -   --gse-semantic-subheading-bold-lineHeight: 20px; /* name derived by the documented rule */
    -   --gse-semantic-subheading-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-subheading-semiBold-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-subheading-semiBold-fontSize: 14px; /* name derived by the documented rule */
    -   --gse-semantic-subheading-semiBold-lineHeight: 20px; /* name derived by the documented rule */
    -   --gse-semantic-subheading-regular-fontFamily: Urbanist; /* name derived by the documented rule */
    -   --gse-semantic-subheading-regular-fontWeight: 400; /* name derived by the documented rule */
    -   --gse-semantic-subheading-regular-fontSize: 14px; /* name derived by the documented rule */
    -   --gse-semantic-subheading-regular-lineHeight: 20px; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-regular-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-regular-fontWeight: 400; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-regular-fontSize: 16px; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-regular-lineHeight: 24px; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-link-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-link-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-link-fontSize: 16px; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-link-lineHeight: 24px; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-bold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-bold-fontWeight: 700; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-bold-fontSize: 16px; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-bold-lineHeight: 24px; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-semiBold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-semiBold-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-semiBold-fontSize: 16px; /* name derived by the documented rule */
    -   --gse-semantic-body-lg-semiBold-lineHeight: 24px; /* name derived by the documented rule */
    -   --gse-semantic-body-md-regular-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-md-regular-fontWeight: 400; /* name derived by the documented rule */
    -   --gse-semantic-body-md-regular-fontSize: 14px; /* name derived by the documented rule */
    -   --gse-semantic-body-md-regular-lineHeight: 20px; /* name derived by the documented rule */
    -   --gse-semantic-body-md-link-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-md-link-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-body-md-link-fontSize: 14px; /* name derived by the documented rule */
    -   --gse-semantic-body-md-link-lineHeight: 20px; /* name derived by the documented rule */
    -   --gse-semantic-body-md-bold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-md-bold-fontWeight: 700; /* name derived by the documented rule */
    -   --gse-semantic-body-md-bold-fontSize: 14px; /* name derived by the documented rule */
    -   --gse-semantic-body-md-bold-lineHeight: 20px; /* name derived by the documented rule */
    -   --gse-semantic-body-md-semiBold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-md-semiBold-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-body-md-semiBold-fontSize: 14px; /* name derived by the documented rule */
    -   --gse-semantic-body-md-semiBold-lineHeight: 20px; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-regular-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-regular-fontWeight: 400; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-regular-fontSize: 12px; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-regular-lineHeight: 18px; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-link-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-link-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-link-fontSize: 12px; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-link-lineHeight: 18px; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-bold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-bold-fontWeight: 700; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-bold-fontSize: 12px; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-bold-lineHeight: 18px; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-semiBold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-semiBold-fontWeight: 600; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-semiBold-fontSize: 12px; /* name derived by the documented rule */
    -   --gse-semantic-body-sm-semiBold-lineHeight: 18px; /* name derived by the documented rule */
    -   --gse-semantic-code-sm-regular-fontFamily: 'Noto Sans Mono'; /* name derived by the documented rule */
    -   --gse-semantic-code-sm-regular-fontWeight: 400; /* name derived by the documented rule */
    -   --gse-semantic-code-sm-regular-fontSize: 12px; /* name derived by the documented rule */
    -   --gse-semantic-code-sm-regular-lineHeight: 16px; /* name derived by the documented rule */
    -   --gse-semantic-typography-heading1-marginBottom: 48px;
    -   --gse-semantic-typography-heading2-marginBottom: 20px;
    -   --gse-semantic-typography-heading3-marginBottom: 16px;
    -   --gse-semantic-typography-heading4-marginBottom: 16px;
    -   /* spacing (B §3) */
    -   --gse-semantic-container-xl-gap: 24px; /* name derived by the documented rule */
    -   --gse-semantic-container-xl-padding: 32px; /* name derived by the documented rule */
    -   --gse-semantic-container-lg-gap: 16px; /* name derived by the documented rule */
    -   --gse-semantic-container-lg-padding: 24px; /* name derived by the documented rule */
    -   --gse-semantic-container-md-gap: 12px; /* name derived by the documented rule */
    -   --gse-semantic-container-md-padding: 16px; /* name derived by the documented rule */
    -   --gse-semantic-container-sm-gap: 8px; /* name derived by the documented rule */
    -   --gse-semantic-container-sm-padding: 12px;
    -   --gse-semantic-container-xs-gap: 4px; /* name derived by the documented rule */
    -   --gse-semantic-container-xs-padding: 8px; /* name derived by the documented rule */
    -   --gse-semantic-container-2xs-gap: 2px; /* name derived by the documented rule */
    -   --gse-semantic-container-2xs-padding: 2px; /* name derived by the documented rule */
    -   --gse-semantic-interactive-xl-gap: 12px; /* name derived by the documented rule */
    -   --gse-semantic-interactive-xl-padding: 16px; /* name derived by the documented rule */
    -   --gse-semantic-interactive-lg-gap: 8px; /* name derived by the documented rule */
    -   --gse-semantic-interactive-lg-padding: 12px; /* name derived by the documented rule */
    -   --gse-semantic-interactive-md-gap: 4px; /* name derived by the documented rule */
    -   --gse-semantic-interactive-md-padding: 8px; /* name derived by the documented rule */
    -   --gse-semantic-interactive-sm-gap: 2px; /* name derived by the documented rule */
    -   --gse-semantic-interactive-sm-padding: 4px; /* name derived by the documented rule */
    -   --gse-semantic-interactive-xs-padding: 2px; /* name derived by the documented rule */
    -   --gse-semantic-formField-gap: 4px; /* name derived by the documented rule */
    -   --gse-semantic-formField-padding: 8px; /* name derived by the documented rule */
    -   --gse-semantic-formControl-textInput-md-padding: 12px; /* name derived by the documented rule */
    -   --gse-semantic-formControl-textInput-sm-padding: 8px; /* name derived by the documented rule */
    -   --gse-semantic-formControl-clickInput-gap: 8px; /* name derived by the documented rule */
    -   --gse-semantic-formControl-clickInput-padding: 4px; /* name derived by the documented rule */
    -   --gse-semantic-formControl-groupedInput-gap: 8px; /* name derived by the documented rule */
    -   --gse-semantic-divider-md-padding: 4px; /* name derived by the documented rule */
    -   --gse-semantic-divider-lg-margin: 8px; /* name derived by the documented rule */
    -   --gse-semantic-divider-md-margin: 4px; /* name derived by the documented rule */
    -   --gse-semantic-divider-sm-margin: 2px; /* name derived by the documented rule */
    -   --gse-semantic-divider-xs-margin: 1px; /* name derived by the documented rule */
    -   --gse-semantic-focusOutline-offset: 1px; /* name derived by the documented rule */
    -   /* size (B §4) */
    -   --gse-semantic-size-container-xl: 48px; /* name derived by the documented rule */
    -   --gse-semantic-size-container-lg: 40px; /* name derived by the documented rule */
    -   --gse-semantic-size-container-md: 32px; /* name derived by the documented rule */
    -   --gse-semantic-size-container-sm-height: 32px; /* name derived by the documented rule */
    -   --gse-semantic-size-container-sm-minHeight: 20px; /* name derived by the documented rule */
    -   --gse-semantic-size-container-xs-height: 20px; /* name derived by the documented rule */
    -   --gse-semantic-size-container-xs-minHeight: 16px; /* name derived by the documented rule */
    -   --gse-semantic-size-container-2xs: 12px; /* name derived by the documented rule */
    -   --gse-semantic-size-container-3xs: 8px; /* name derived by the documented rule */
    -   --gse-semantic-size-container-4xs: 4px; /* name derived by the documented rule */
    -   --gse-semantic-size-interactive-xl: 40px; /* name derived by the documented rule */
    -   --gse-semantic-size-interactive-md: 32px; /* name derived by the documented rule */
    -   --gse-semantic-size-interactive-sm: 24px; /* name derived by the documented rule */
    -   --gse-semantic-size-interactive-xs: 20px; /* name derived by the documented rule */
    -   --gse-semantic-size-formControl-textInput-lg-height: 98px; /* name derived by the documented rule */
    -   --gse-semantic-size-formControl-textInput-md-height: 32px; /* name derived by the documented rule */
    -   --gse-semantic-size-formControl-clickInput-md: 32px; /* name derived by the documented rule */
    -   --gse-semantic-size-formControl-clickInput-sm: 16px; /* name derived by the documented rule */
    -   --gse-semantic-size-divider-width: 1px; /* name derived by the documented rule */
    -   --gse-semantic-size-divider-trackHeight: 4px; /* name derived by the documented rule */
    -   --gse-semantic-size-divider-tabIndicatorWidth: 2px; /* name derived by the documented rule */
    -   --gse-semantic-size-assets-xs: 8px; /* name derived by the documented rule */
    -   --gse-semantic-size-assets-sm: 16px; /* name derived by the documented rule */
    -   --gse-semantic-size-assets-md: 24px; /* name derived by the documented rule */
    -   --gse-semantic-size-assets-lg: 32px; /* name derived by the documented rule */
    -   --gse-semantic-size-assets-xl: 48px; /* name derived by the documented rule */
    -   /* radius (B §7.1) */
    -   --gse-semantic-radius-container-sm: 4px; /* name derived by the documented rule */
    -   --gse-semantic-radius-container-md: 8px; /* name derived by the documented rule */
    -   --gse-semantic-radius-container-lg: 16px; /* name derived by the documented rule */
    -   --gse-semantic-radius-container-full: 100%; /* name derived by the documented rule */
    -   --gse-semantic-radius-interactive-sm: 4px; /* name derived by the documented rule */
    -   --gse-semantic-radius-interactive-lg: 16px; /* name derived by the documented rule */
    -   --gse-semantic-radius-interactive-xl: 100%; /* name derived by the documented rule */
    -   --gse-semantic-radius-formControl-textInput-sm: 2px; /* name derived by the documented rule */
    -   --gse-semantic-radius-formControl-textInput-md: 4px; /* name derived by the documented rule */
    -   --gse-semantic-radius-formControl-textInput-lg: 8px; /* name derived by the documented rule */
    -   --gse-semantic-radius-focusOutline-xs: 2px; /* name derived by the documented rule */
    -   --gse-semantic-radius-focusOutline-sm: 4px; /* name derived by the documented rule */
    -   --gse-semantic-radius-focusOutline-md: 8px; /* name derived by the documented rule */
    -   --gse-semantic-radius-focusOutline-lg: 16px; /* name derived by the documented rule */
    -   --gse-semantic-radius-focusOutline-xl: 20px; /* name derived by the documented rule */
    -   --gse-semantic-radius-focusOutline-full: 100%; /* name derived by the documented rule */
    -   /* border (B §7.2) */
    -   --gse-semantic-borderWidth-container-edges: 1px; /* name derived by the documented rule */
    -   --gse-semantic-borderWidth-container-divider: 1px; /* name derived by the documented rule */
    -   --gse-semantic-borderWidth-focusOutline-sm: 1px; /* name derived by the documented rule */
    -   --gse-semantic-borderWidth-focusOutline-md: 2px; /* name derived by the documented rule */
    -   --gse-semantic-borderWidth-formControl-textInput-edges: 1px; /* name derived by the documented rule */
    -   --gse-semantic-borderWidth-formControl-textInput-divider: 1px; /* name derived by the documented rule */
    -   --gse-semantic-borderWidth-formControl-clickInput-handle: 2px; /* name derived by the documented rule */
    -   --gse-semantic-borderWidth-interactive-divider-lg: 2px; /* name derived by the documented rule */
    -   --gse-semantic-borderWidth-interactive-divider-sm: 1px; /* name derived by the documented rule */
    -   --gse-semantic-borderWidth-interactive-edges: 1px; /* name derived by the documented rule */
    -   /* elevation (B §6) */
    -   --gse-semantic-elevation-0Page: 0;
    -   --gse-semantic-elevation-1Card: 1;
    -   --gse-semantic-elevation-2SidePanel: 100;
    -   --gse-semantic-elevation-3GlobalNavigation: 200;
    -   --gse-semantic-elevation-4Copilot: 300;
    -   --gse-semantic-elevation-5Shroud: 400;
    -   --gse-semantic-elevation-6Modal: 401;
    -   --gse-semantic-elevation-7Menu: 500;
    -   --gse-semantic-elevation-8DraggedItem: 600;
    -   --gse-semantic-elevation-9Toast: 700;
    -   --gse-semantic-elevation-10Tooltip: 800;
    -   /* layout (B §5 / E / G) */
    -   --gse-semantic-grid-desktop-columns: 12; /* name derived by the documented rule */
    -   --gse-semantic-grid-desktop-margin: 24px; /* name derived by the documented rule */
    -   --gse-semantic-grid-desktop-gutter: 16px; /* name derived by the documented rule */
    -   --gse-semantic-grid-dashboard-gutter: 24px; /* name derived by the documented rule */
    -   --gse-semantic-grid-mobile-columns: 4; /* name derived by the documented rule */
    -   --gse-semantic-grid-mobile-margin: 24px; /* name derived by the documented rule */
    -   --gse-semantic-grid-mobile-gutter: 12px; /* name derived by the documented rule */
    -   --gse-semantic-layout-appBar-height: 64px; /* name derived by the documented rule */
    -   --gse-semantic-layout-sideNav-width: 280px; /* name derived by the documented rule */
    -   --gse-semantic-layout-sideNav-widthTwoLevels: 580px; /* name derived by the documented rule */
    -   --gse-semantic-layout-sidePanel-widthSm: 400px; /* name derived by the documented rule */
    -   --gse-semantic-layout-sidePanel-widthMd: 560px; /* name derived by the documented rule */
    -   --gse-semantic-layout-sidePanel-widthLg: 960px; /* name derived by the documented rule */
    -   --gse-semantic-layout-form-maxWidth: 960px; /* name derived by the documented rule */
    - }
    - .flare-text-heading-xl-bold { font-family: var(--gse-semantic-heading-xl-bold-fontFamily); font-weight: var(--gse-semantic-heading-xl-bold-fontWeight); font-size: var(--gse-semantic-heading-xl-bold-fontSize); line-height: var(--gse-semantic-heading-xl-bold-lineHeight); }
    - .flare-text-heading-xl-semiBold { font-family: var(--gse-semantic-heading-xl-semiBold-fontFamily); font-weight: var(--gse-semantic-heading-xl-semiBold-fontWeight); font-size: var(--gse-semantic-heading-xl-semiBold-fontSize); line-height: var(--gse-semantic-heading-xl-semiBold-lineHeight); }
    - .flare-text-heading-lg-bold { font-family: var(--gse-semantic-heading-lg-bold-fontFamily); font-weight: var(--gse-semantic-heading-lg-bold-fontWeight); font-size: var(--gse-semantic-heading-lg-bold-fontSize); line-height: var(--gse-semantic-heading-lg-bold-lineHeight); }
    - .flare-text-heading-lg-semiBold { font-family: var(--gse-semantic-heading-lg-semiBold-fontFamily); font-weight: var(--gse-semantic-heading-lg-semiBold-fontWeight); font-size: var(--gse-semantic-heading-lg-semiBold-fontSize); line-height: var(--gse-semantic-heading-lg-semiBold-lineHeight); }
    - .flare-text-heading-md-bold { font-family: var(--gse-semantic-heading-md-bold-fontFamily); font-weight: var(--gse-semantic-heading-md-bold-fontWeight); font-size: var(--gse-semantic-heading-md-bold-fontSize); line-height: var(--gse-semantic-heading-md-bold-lineHeight); }
    - .flare-text-heading-md-semiBold { font-family: var(--gse-semantic-heading-md-semiBold-fontFamily); font-weight: var(--gse-semantic-heading-md-semiBold-fontWeight); font-size: var(--gse-semantic-heading-md-semiBold-fontSize); line-height: var(--gse-semantic-heading-md-semiBold-lineHeight); }
    - .flare-text-heading-sm-bold { font-family: var(--gse-semantic-heading-sm-bold-fontFamily); font-weight: var(--gse-semantic-heading-sm-bold-fontWeight); font-size: var(--gse-semantic-heading-sm-bold-fontSize); line-height: var(--gse-semantic-heading-sm-bold-lineHeight); }
    - .flare-text-heading-sm-semiBold { font-family: var(--gse-semantic-heading-sm-semiBold-fontFamily); font-weight: var(--gse-semantic-heading-sm-semiBold-fontWeight); font-size: var(--gse-semantic-heading-sm-semiBold-fontSize); line-height: var(--gse-semantic-heading-sm-semiBold-lineHeight); }
    - .flare-text-heading-xs-bold { font-family: var(--gse-semantic-heading-xs-bold-fontFamily); font-weight: var(--gse-semantic-heading-xs-bold-fontWeight); font-size: var(--gse-semantic-heading-xs-bold-fontSize); line-height: var(--gse-semantic-heading-xs-bold-lineHeight); }
    - .flare-text-heading-xs-semiBold { font-family: var(--gse-semantic-heading-xs-semiBold-fontFamily); font-weight: var(--gse-semantic-heading-xs-semiBold-fontWeight); font-size: var(--gse-semantic-heading-xs-semiBold-fontSize); line-height: var(--gse-semantic-heading-xs-semiBold-lineHeight); }
    - .flare-text-heading-overline { font-family: var(--gse-semantic-heading-overline-fontFamily); font-weight: var(--gse-semantic-heading-overline-fontWeight); font-size: var(--gse-semantic-heading-overline-fontSize); line-height: var(--gse-semantic-heading-overline-lineHeight); text-transform: uppercase; }
    - .flare-text-subheading-bold { font-family: var(--gse-semantic-subheading-bold-fontFamily); font-weight: var(--gse-semantic-subheading-bold-fontWeight); font-size: var(--gse-semantic-subheading-bold-fontSize); line-height: var(--gse-semantic-subheading-bold-lineHeight); }
    - .flare-text-subheading-semiBold { font-family: var(--gse-semantic-subheading-semiBold-fontFamily); font-weight: var(--gse-semantic-subheading-semiBold-fontWeight); font-size: var(--gse-semantic-subheading-semiBold-fontSize); line-height: var(--gse-semantic-subheading-semiBold-lineHeight); }
    - .flare-text-subheading-regular { font-family: var(--gse-semantic-subheading-regular-fontFamily); font-weight: var(--gse-semantic-subheading-regular-fontWeight); font-size: var(--gse-semantic-subheading-regular-fontSize); line-height: var(--gse-semantic-subheading-regular-lineHeight); }
    - .flare-text-body-lg-regular { font-family: var(--gse-semantic-body-lg-regular-fontFamily); font-weight: var(--gse-semantic-body-lg-regular-fontWeight); font-size: var(--gse-semantic-body-lg-regular-fontSize); line-height: var(--gse-semantic-body-lg-regular-lineHeight); }
    - .flare-text-body-lg-link { font-family: var(--gse-semantic-body-lg-link-fontFamily); font-weight: var(--gse-semantic-body-lg-link-fontWeight); font-size: var(--gse-semantic-body-lg-link-fontSize); line-height: var(--gse-semantic-body-lg-link-lineHeight); text-decoration: underline; }
    - .flare-text-body-lg-bold { font-family: var(--gse-semantic-body-lg-bold-fontFamily); font-weight: var(--gse-semantic-body-lg-bold-fontWeight); font-size: var(--gse-semantic-body-lg-bold-fontSize); line-height: var(--gse-semantic-body-lg-bold-lineHeight); }
    - .flare-text-body-lg-semiBold { font-family: var(--gse-semantic-body-lg-semiBold-fontFamily); font-weight: var(--gse-semantic-body-lg-semiBold-fontWeight); font-size: var(--gse-semantic-body-lg-semiBold-fontSize); line-height: var(--gse-semantic-body-lg-semiBold-lineHeight); }
    - .flare-text-body-md-regular { font-family: var(--gse-semantic-body-md-regular-fontFamily); font-weight: var(--gse-semantic-body-md-regular-fontWeight); font-size: var(--gse-semantic-body-md-regular-fontSize); line-height: var(--gse-semantic-body-md-regular-lineHeight); }
    - .flare-text-body-md-link { font-family: var(--gse-semantic-body-md-link-fontFamily); font-weight: var(--gse-semantic-body-md-link-fontWeight); font-size: var(--gse-semantic-body-md-link-fontSize); line-height: var(--gse-semantic-body-md-link-lineHeight); text-decoration: underline; }
    - .flare-text-body-md-bold { font-family: var(--gse-semantic-body-md-bold-fontFamily); font-weight: var(--gse-semantic-body-md-bold-fontWeight); font-size: var(--gse-semantic-body-md-bold-fontSize); line-height: var(--gse-semantic-body-md-bold-lineHeight); }
    - .flare-text-body-md-semiBold { font-family: var(--gse-semantic-body-md-semiBold-fontFamily); font-weight: var(--gse-semantic-body-md-semiBold-fontWeight); font-size: var(--gse-semantic-body-md-semiBold-fontSize); line-height: var(--gse-semantic-body-md-semiBold-lineHeight); }
    - .flare-text-body-sm-regular { font-family: var(--gse-semantic-body-sm-regular-fontFamily); font-weight: var(--gse-semantic-body-sm-regular-fontWeight); font-size: var(--gse-semantic-body-sm-regular-fontSize); line-height: var(--gse-semantic-body-sm-regular-lineHeight); }
    - .flare-text-body-sm-link { font-family: var(--gse-semantic-body-sm-link-fontFamily); font-weight: var(--gse-semantic-body-sm-link-fontWeight); font-size: var(--gse-semantic-body-sm-link-fontSize); line-height: var(--gse-semantic-body-sm-link-lineHeight); text-decoration: underline; }
    - .flare-text-body-sm-bold { font-family: var(--gse-semantic-body-sm-bold-fontFamily); font-weight: var(--gse-semantic-body-sm-bold-fontWeight); font-size: var(--gse-semantic-body-sm-bold-fontSize); line-height: var(--gse-semantic-body-sm-bold-lineHeight); }
    - .flare-text-body-sm-semiBold { font-family: var(--gse-semantic-body-sm-semiBold-fontFamily); font-weight: var(--gse-semantic-body-sm-semiBold-fontWeight); font-size: var(--gse-semantic-body-sm-semiBold-fontSize); line-height: var(--gse-semantic-body-sm-semiBold-lineHeight); }
    - .flare-text-code-sm-regular { font-family: var(--gse-semantic-code-sm-regular-fontFamily); font-weight: var(--gse-semantic-code-sm-regular-fontWeight); font-size: var(--gse-semantic-code-sm-regular-fontSize); line-height: var(--gse-semantic-code-sm-regular-lineHeight); }
    - 
    - /* === 6. Bridge to OutSystems UI variables === */
    - /* source: src/bridge.css */
    - /* Maps OutSystems UI variables (read from the Dev stylesheet, docs/outsystems-ui-variables.md) to Flare tokens.
    -    Declared on :root and on every [flare-mode] element, so the mapping is resolved again inside a scoped dark container (a var() in a custom property is resolved where it is declared). OutSystems UI hue scales
    -    (red, pink, grape ... yellow, 7 shades each) are not part of Spark's semantic palette and are left untouched. */
    - :root,
    - [flare-mode] {
    -   /* brand and interactive */
    -   --color-primary: var(--gse-semantic-background-interactive-primary-default);
    -   --color-primary-hover: var(--gse-semantic-background-interactive-primary-hover);
    -   --color-primary-selected: var(--gse-semantic-background-interactive-secondary-default); /* derived: OutSystems UI "selected" tint has no Spark token; secondary default is the nearest published tint */
    -   --color-primary-lightest: linear-gradient(var(--gse-semantic-background-interactive-secondary-default), var(--gse-semantic-background-interactive-secondary-default)); /* derived: same as primary-selected, kept as a gradient because OutSystems UI uses it as a background-image */
    -   --color-secondary: var(--gse-semantic-background-container-highConstrast-default); /* derived: no Spark "secondary brand colour"; the high-contrast surface is the closest dark anchor */
    -   --color-focus-outer: var(--gse-semantic-border-container-edges-enabled); /* derived: Spark does not publish a focus colour; the enabled/selected edge colour is used */
    -   --color-focus-inner: var(--gse-semantic-background-container-page-default); /* derived: inner ring takes the page colour so it stays visible in dark mode */
    - 
    -   /* neutral scale 0 (lightest surface) to 10 (strongest text); flips in dark mode */
    -   --color-neutral-0: var(--gse-semantic-background-container-page-default);
    -   --color-neutral-1: var(--gse-semantic-background-container-page-tonalSubtle);
    -   --color-neutral-2: var(--gse-semantic-background-container-page-tonalMedium);
    -   --color-neutral-3: var(--gse-semantic-border-container-edges-dataTable-divider); /* derived: neutral steps 3-8 map by role (divider, edge, icon, text emphasis); Spark has no 11-step neutral scale */
    -   --color-neutral-4: var(--gse-semantic-border-container-edges-dataTable-default); /* derived: see neutral-3 */
    -   --color-neutral-5: var(--gse-semantic-border-container-edges-default); /* derived: see neutral-3 */
    -   --color-neutral-6: var(--gse-semantic-foreground-formControl-clickInput-enabled); /* derived: see neutral-3 */
    -   --color-neutral-7: var(--gse-semantic-foreground-container-lowEmphasis); /* derived: see neutral-3 */
    -   --color-neutral-8: var(--gse-semantic-foreground-container-midEmphasis); /* derived: see neutral-3 */
    -   --color-neutral-9: var(--gse-semantic-foreground-container-highEmphasis);
    -   --color-neutral-10: var(--gse-semantic-background-container-highConstrast-default); /* derived: see neutral-3 */
    - 
    -   /* feedback */
    -   --color-error: var(--gse-semantic-foreground-system-error-accent);
    -   --color-error-light: var(--gse-semantic-background-formControl-clickInput-tonalSubtle); /* derived: the Spark page prints these tonal pairs without a group name; identified by core palette family (pepper = error) */
    -   --color-warning: var(--gse-semantic-foreground-system-warning-accent);
    -   --color-warning-light: var(--gse-semantic-background-formControl-clickInput-tonalSubtleVariant2); /* derived: honey family = warning, see error-light */
    -   --color-success: var(--gse-semantic-foreground-system-success-accent);
    -   --color-success-light: var(--gse-semantic-background-formControl-clickInput-tonalSubtleVariant3); /* derived: emerald family = success, see error-light */
    -   --color-info: var(--gse-semantic-foreground-system-info-accent);
    -   --color-info-light: var(--gse-semantic-background-formControl-clickInput-tonalSubtleVariant5); /* derived: azure family = info, see error-light */
    - 
    -   /* page */
    -   --color-background-body: var(--gse-semantic-background-container-page-tonalSubtle);
    -   --color-background-login: var(--gse-semantic-background-container-page-default);
    -   --header-color: var(--gse-semantic-background-container-page-default); /* derived: Spark publishes no header colour; the page colour is used (app bar comes with S3) */
    - 
    -   /* typography sizes: Spark has 16/14/12 for body and 36 to 14 for headings */
    -   --font-size-display: var(--gse-semantic-heading-xl-bold-fontSize); /* derived: OutSystems UI "display" has no Spark name; heading/xl is the only 36px style */
    -   --font-size-h1: var(--gse-semantic-heading-md-bold-fontSize); /* Spark documents H1 = heading/md/bold (18px) */
    -   --font-size-h2: var(--gse-semantic-heading-sm-bold-fontSize);
    -   --font-size-h3: var(--gse-semantic-heading-xs-bold-fontSize);
    -   --font-size-h4: var(--gse-semantic-heading-xs-bold-fontSize); /* derived: Spark names only three heading levels for apps (H1-H3); xs is used for 4th to 6th level */
    -   --font-size-h5: var(--gse-semantic-heading-xs-bold-fontSize); /* derived: see h4 */
    -   --font-size-h6: var(--gse-semantic-heading-xs-bold-fontSize); /* derived: see h4 */
    -   --font-size-base: var(--gse-semantic-body-md-regular-fontSize); /* derived: OutSystems UI base is 16px, Spark's default paragraph is body/md 14px */
    -   --font-size-s: var(--gse-semantic-body-sm-regular-fontSize); /* derived: Spark has no size between 14 and 12 besides body/sm */
    -   --font-size-xs: var(--gse-semantic-body-sm-regular-fontSize); /* derived: see font-size-s */
    -   --font-regular: var(--gse-semantic-body-md-regular-fontWeight);
    -   --font-semi-bold: var(--gse-semantic-body-md-semiBold-fontWeight);
    -   --font-bold: var(--gse-semantic-body-md-bold-fontWeight);
    - 
    -   /* spacing */
    -   --space-xs: var(--gse-semantic-container-xs-gap);
    -   --space-s: var(--gse-semantic-container-xs-padding);
    -   --space-base: var(--gse-semantic-container-md-padding);
    -   --space-m: var(--gse-semantic-container-lg-padding);
    -   --space-l: var(--gse-semantic-container-xl-padding);
    -   --space-xl: var(--gse-semantic-size-container-lg); /* derived: Spark has no 40px spacing token; the 40px container size is the published 40 */
    -   --space-xxl: var(--gse-semantic-size-assets-xl); /* derived: Spark has no 48px spacing token; the 48px asset size is the published 48 */
    - 
    -   /* radius and borders */
    -   --border-radius-soft: var(--gse-semantic-radius-container-sm);
    -   --border-radius-rounded: var(--gse-semantic-radius-interactive-lg); /* derived: OutSystems UI "rounded" is a pill (100px); Spark's 16px tag radius is the nearest published pill */
    -   --border-radius-circle: var(--gse-semantic-radius-container-full); /* derived: Spark names the 100% radius "full", OutSystems UI "circle" */
    -   --border-size-s: var(--gse-semantic-borderWidth-container-edges);
    -   --border-size-m: var(--gse-semantic-borderWidth-focusOutline-md); /* derived: Spark has no 2px general border; the 2px focus outline width is the nearest published 2px */
    - 
    -   /* layout sizes */
    -   --header-size: var(--gse-semantic-layout-appBar-height);
    - }
    - /* Not bridged on purpose (Spark publishes no value): --shadow-xs..xl, --font-light, --border-size-l,
    -    --header-size-content, --bottom-bar-size, --footer-height, and --side-menu-size (OutSystems UI redeclares it on
    -    .layout-native.aside-visible/-expandable with a more specific selector; handled in S3 with the layout classes). They keep OutSystems UI's defaults. */
    - 
    - /* === 7. Base === */
    - /* source: src/base.css */
    - /* Base styles for S1. Typography, headings and fonts come with S2; the page shell with S3. */
    - body {
    -   background-color: var(--gse-semantic-background-container-page-tonalSubtle);
    -   color: var(--gse-semantic-foreground-container-midEmphasis);
    - }
    - a {
    -   color: var(--gse-semantic-foreground-interactive-link-default);
    - }
    - a:hover {
    -   color: var(--gse-semantic-foreground-interactive-link-hover);
    - }
    - a:active {
    -   color: var(--gse-semantic-foreground-interactive-link-active);
    - }
    - a:visited {
    -   color: var(--gse-semantic-foreground-interactive-link-visited);
    - }
    - :focus-visible {
    -   outline: var(--gse-semantic-borderWidth-focusOutline-md) solid var(--gse-semantic-border-container-edges-enabled); /* derived: Spark publishes the 2px width and 1px offset but no focus colour */
    + @font-face { font-family: "Urbanist"; font-weight: 400; font-style: normal; font-display: swap; src: url("/Flare_TH/Urbanist-400.woff2") format("woff2"); }
    + @font-face { font-family: "Urbanist"; font-weight: 600; font-style: normal; font-display: swap; src: url("/Flare_TH/Urbanist-600.woff2") format("woff2"); }
    + @font-face { font-family: "Urbanist"; font-weight: 700; font-style: normal; font-display: swap; src: url("/Flare_TH/Urbanist-700.woff2") format("woff2"); }
    + @font-face { font-family: "Noto Sans"; font-weight: 400; font-style: normal; font-display: swap; src: url("/Flare_TH/NotoSans-400.woff2") format("woff2"); }
    + @font-face { font-family: "Noto Sans"; font-weight: 600; font-style: normal; font-display: swap; src: url("/Flare_TH/NotoSans-600.woff2") format("woff2"); }
    + @font-face { font-family: "Noto Sans"; font-weight: 700; font-style: normal; font-display: swap; src: url("/Flare_TH/NotoSans-700.woff2") format("woff2"); }
    + @font-face { font-family: "Noto Sans Mono"; font-weight: 400; font-style: normal; font-display: swap; src: url("/Flare_TH/NotoSansMono-400.woff2") format("woff2"); }
    + 
    + /* === 2. Core tokens === */
    + :root {
    +   --gse-core-120d: #117fa7;
    +   --gse-core-azureBlue-100: #d5def7;
    +   --gse-core-azureBlue-200: #adbff0;
    +   --gse-core-azureBlue-300: #829ce5;
    +   --gse-core-azureBlue-400: #5476d5;
    +   --gse-core-azureBlue-500: #2954cb;
    +   --gse-core-azureBlue-600: #2143a2;
    +   --gse-core-azureBlue-700: #19327a;
    +   --gse-core-azureBlue-800: #102251;
    +   --gse-core-azureBlue-900: #0c193d;
    +   --gse-core-azureBlue-950: #081129;
    +   --gse-core-brand-10: #ff451a;
    +   --gse-core-chatBubble-10: #f5f6fa;
    +   --gse-core-chatBubble-20: #e6f4fa;
    +   --gse-core-chatBubble-30: #ffece8;
    +   --gse-core-chatBubble-40: #fff4dc;
    +   --gse-core-chatBubble-50: #eee3ff;
    +   --gse-core-coral-400: #ff9dad;
    +   --gse-core-coral-500: #ff7d92;
    +   --gse-core-coral-600: #ff5c77;
    +   --gse-core-coral-800: #993747;
    +   --gse-core-emerald-100: #cef0e6;
    +   --gse-core-emerald-200: #9de1cd;
    +   --gse-core-emerald-500: #09b581;
    +   --gse-core-emerald-700: #056d4d;
    +   --gse-core-emerald-800: #044834;
    +   --gse-core-genesysNavy-50: #f0f1f5;
    +   --gse-core-genesysNavy-100: #dfe3ec;
    +   --gse-core-genesysNavy-200: #bfc6d9;
    +   --gse-core-genesysNavy-300: #9faac6;
    +   --gse-core-genesysNavy-400: #808db2;
    +   --gse-core-genesysNavy-500: #596ea6;
    +   --gse-core-genesysNavy-600: #3d538f;
    +   --gse-core-genesysNavy-700: #263b73;
    +   --gse-core-genesysNavy-800: #152550;
    +   --gse-core-genesysNavy-900: #141c34;
    +   --gse-core-genesysOrange-200: #ffb5a3;
    +   --gse-core-genesysOrange-500: #ff451a;
    +   --gse-core-genesysOrange-600: #cc3715;
    +   --gse-core-genesysOrange-700: #992910;
    +   --gse-core-genesysOrange-800: #661c0a;
    +   --gse-core-haze-50: #f5f6fa;
    +   --gse-core-haze-100: #ebedf5;
    +   --gse-core-haze-150: #dce1ed;
    +   --gse-core-haze-200: #cad1e1;
    +   --gse-core-haze-300: #c1c6d4;
    +   --gse-core-haze-400: #b2b7c4;
    +   --gse-core-haze-500: #a3a8b5;
    +   --gse-core-haze-600: #848891;
    +   --gse-core-haze-700: #6a6d75;
    +   --gse-core-haze-800: #4f5157;
    +   --gse-core-haze-850: #3e4044;
    +   --gse-core-haze-900: #2a2a2e;
    +   --gse-core-haze-950: #1e1e21;
    +   --gse-core-honey-100: #fef4d8;
    +   --gse-core-honey-200: #fce9b2;
    +   --gse-core-honey-500: #f8c73e;
    +   --gse-core-honey-700: #9a7b25;
    +   --gse-core-honey-800: #6c5619;
    +   --gse-core-honey-900: #3d300c;
    +   --gse-core-island-50: #e6f4fa;
    +   --gse-core-island-100: #cdeaf5;
    +   --gse-core-island-200: #9fd6ea;
    +   --gse-core-island-300: #81cbe5;
    +   --gse-core-island-400: #53bee5;
    +   --gse-core-island-500: #28afe0;
    +   --gse-core-island-600: #1589b2;
    +   --gse-core-island-700: #056385;
    +   --gse-core-island-800: #04445c;
    +   --gse-core-island-900: #003447;
    +   --gse-core-island-950: #002533;
    +   --gse-core-jade-200: #cceee6;
    +   --gse-core-jade-600: #54c6ab;
    +   --gse-core-jade-800: #327767;
    +   --gse-core-mango-400: #ffdd96;
    +   --gse-core-mango-600: #ffc650;
    +   --gse-core-mango-900: #664f20;
    +   --gse-core-mineral-400: #9ac1e8;
    +   --gse-core-mineral-600: #5798d9;
    +   --gse-core-mineral-700: #467aae;
    +   --gse-core-mineral-800: #345b82;
    +   --gse-core-mineral-900: #233d57;
    +   --gse-core-pear-400: #c6dd98;
    +   --gse-core-pear-600: #a0c654;
    +   --gse-core-pear-800: #607732;
    +   --gse-core-pepper-100: #f9d3da;
    +   --gse-core-pepper-200: #f3a7b5;
    +   --gse-core-pepper-400: #e84e6a;
    +   --gse-core-pepper-500: #e22245;
    +   --gse-core-pepper-600: #b51b37;
    +   --gse-core-pepper-700: #881429;
    +   --gse-core-pepper-800: #5a0e1c;
    +   --gse-core-pepper-900: #440a15;
    +   --gse-core-plum-400: #cdacff;
    +   --gse-core-plum-600: #ac75ff;
    +   --gse-core-plum-700: #8a5ecc;
    +   --gse-core-plum-800: #674699;
    +   --gse-core-plum-950: #34234d;
    +   --gse-core-primary-40: #e7e9f9;
    +   --gse-core-primary-40d: #465066;
    +   --gse-core-primary-50d: #485675;
    +   --gse-core-primary-60d: #364a72;
    +   --gse-core-raspberry-400: #ef9ee1;
    +   --gse-core-raspberry-600: #e55ecd;
    +   --gse-core-raspberry-700: #b74ba4;
    +   --gse-core-raspberry-800: #89387b;
    +   --gse-core-transparent: rgba(0,0,0,0%);
    +   --gse-core-white: #ffffff;
    + }
    + 
    + /* === 3. Semantic colour, light === */
    + :root {
    +   --gse-semantic-background-interactive-primary-default: var(--gse-core-azureBlue-600);
    +   --gse-semantic-background-interactive-primary-hover: var(--gse-core-azureBlue-700);
    +   --gse-semantic-background-interactive-primary-active: var(--gse-core-azureBlue-800);
    +   --gse-semantic-background-interactive-secondary-default: var(--gse-core-primary-40);
    +   --gse-semantic-background-interactive-secondary-hover: var(--gse-core-azureBlue-100);
    +   --gse-semantic-background-interactive-secondary-active: var(--gse-core-azureBlue-200);
    +   --gse-semantic-background-interactive-tertiary-default: var(--gse-core-transparent);
    +   --gse-semantic-background-interactive-tertiary-hover: var(--gse-core-azureBlue-700);
    +   --gse-semantic-background-interactive-tertiary-active: var(--gse-core-azureBlue-800);
    +   --gse-semantic-background-interactive-ghost-default: var(--gse-core-transparent);
    +   --gse-semantic-background-interactive-ghost-hover: var(--gse-core-azureBlue-100);
    +   --gse-semantic-background-interactive-ghost-active: var(--gse-core-azureBlue-200);
    +   --gse-semantic-background-interactive-subtle-default: var(--gse-core-white);
    +   --gse-semantic-background-interactive-subtle-hover: var(--gse-core-azureBlue-100);
    +   --gse-semantic-background-interactive-subtle-active: var(--gse-core-azureBlue-200);
    +   --gse-semantic-background-interactive-danger-default: var(--gse-core-pepper-500);
    +   --gse-semantic-background-interactive-danger-hover: var(--gse-core-pepper-700);
    +   --gse-semantic-background-interactive-danger-active: var(--gse-core-pepper-900);
    +   --gse-semantic-background-container-page-default: var(--gse-core-white);
    +   --gse-semantic-background-container-page-tonalSubtle: var(--gse-core-haze-50);
    +   --gse-semantic-background-container-page-tonalMedium: var(--gse-core-haze-100);
    +   --gse-semantic-background-container-page-tonalHigh: var(--gse-core-azureBlue-100);
    +   --gse-semantic-background-container-elevated-default: var(--gse-core-white);
    +   --gse-semantic-background-container-elevated-hover: var(--gse-core-primary-40);
    +   --gse-semantic-background-container-elevated-active: var(--gse-core-azureBlue-200);
    +   --gse-semantic-background-container-elevated-error: var(--gse-core-pepper-200);
    +   --gse-semantic-background-container-elevated-header: var(--gse-core-haze-50);
    +   --gse-semantic-background-container-elevated-activeSubtle: var(--gse-core-azureBlue-100);
    +   --gse-semantic-background-container-highConstrast-default: var(--gse-core-haze-900);
    +   --gse-semantic-background-container-highConstrast-hover: var(--gse-core-azureBlue-950);
    +   --gse-semantic-background-container-highConstrast-active: var(--gse-core-azureBlue-900);
    +   --gse-semantic-background-container-chatBubble-agent: var(--gse-core-chatBubble-10);
    +   --gse-semantic-background-container-chatBubble-costumer: var(--gse-core-chatBubble-20);
    +   --gse-semantic-background-container-chatBubble-bot: var(--gse-core-chatBubble-30);
    +   --gse-semantic-background-container-chatBubble-public: var(--gse-core-chatBubble-40);
    +   --gse-semantic-background-container-chatBubble-digitalConsultation: var(--gse-core-chatBubble-50);
    +   --gse-semantic-background-formControl-textInput-track: var(--gse-core-white);
    +   --gse-semantic-background-formControl-clickInput-track: var(--gse-core-haze-300);
    +   --gse-semantic-background-formControl-clickInput-tonalMedium: var(--gse-core-pepper-200);
    +   --gse-semantic-background-formControl-clickInput-tonalSubtle: var(--gse-core-pepper-100);
    +   --gse-semantic-background-formControl-clickInput-tonalMediumVariant2: var(--gse-core-honey-200); /* name repeated on the source page without a group label */
    +   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant2: var(--gse-core-honey-100); /* name repeated on the source page without a group label */
    +   --gse-semantic-background-formControl-clickInput-tonalMediumVariant3: var(--gse-core-emerald-200); /* name repeated on the source page without a group label */
    +   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant3: var(--gse-core-emerald-100); /* name repeated on the source page without a group label */
    +   --gse-semantic-background-formControl-clickInput-tonalMediumVariant4: var(--gse-core-genesysNavy-100); /* name repeated on the source page without a group label */
    +   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant4: var(--gse-core-genesysNavy-50); /* name repeated on the source page without a group label */
    +   --gse-semantic-background-formControl-clickInput-tonalMediumVariant5: var(--gse-core-azureBlue-100); /* name repeated on the source page without a group label */
    +   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant5: var(--gse-core-azureBlue-100); /* name repeated on the source page without a group label */
    +   --gse-semantic-background-system-status-available: var(--gse-core-emerald-500);
    +   --gse-semantic-background-system-status-busy: var(--gse-core-pepper-500);
    +   --gse-semantic-background-system-status-away: var(--gse-core-honey-500);
    +   --gse-semantic-background-system-status-onQueue: var(--gse-core-azureBlue-600);
    +   --gse-semantic-background-system-status-offline: var(--gse-core-haze-600);
    +   --gse-semantic-background-system-status-outOfOffice: var(--gse-core-raspberry-700);
    +   --gse-semantic-background-system-status-notification: var(--gse-core-genesysOrange-500);
    +   --gse-semantic-background-system-status-availableReduced: #9de1cd;
    +   --gse-semantic-background-system-status-busyReduced: #f4a7b5;
    +   --gse-semantic-background-system-status-awayReduced: #fce9b2;
    +   --gse-semantic-background-system-status-onQueueReduced: #a6b4da;
    +   --gse-semantic-background-system-status-offlineReduced: #cecfd3;
    +   --gse-semantic-background-system-status-outOfOfficeReduced: #e2b7db;
    +   --gse-semantic-background-system-status-availableReducedVariant2: #9de1cd; /* name repeated on the source page without a group label */
    +   --gse-semantic-background-system-status-busyReducedVariant2: #f4a7b5; /* name repeated on the source page without a group label */
    +   --gse-semantic-background-system-status-awayReducedVariant2: #fce9b2; /* name repeated on the source page without a group label */
    +   --gse-semantic-background-system-status-onQueueReducedVariant2: #a6b4da; /* name repeated on the source page without a group label */
    +   --gse-semantic-background-system-status-offlineReducedVariant2: #cecfd3; /* name repeated on the source page without a group label */
    +   --gse-semantic-background-system-status-outOfOfficeReducedVariant2: #e2b7db; /* name repeated on the source page without a group label */
    +   --gse-semantic-background-system-progressAndLoading-default: var(--gse-core-azureBlue-100);
    +   --gse-semantic-background-system-progressAndLoading-progressed: var(--gse-core-azureBlue-600);
    +   --gse-semantic-background-system-customAccents-bold-accent1: var(--gse-core-genesysNavy-700);
    +   --gse-semantic-background-system-customAccents-bold-accent2: var(--gse-core-genesysNavy-500);
    +   --gse-semantic-background-system-customAccents-bold-accent3: var(--gse-core-jade-600);
    +   --gse-semantic-background-system-customAccents-bold-accent4: var(--gse-core-island-700);
    +   --gse-semantic-background-system-customAccents-bold-accent5: var(--gse-core-pear-800);
    +   --gse-semantic-background-system-customAccents-bold-accent6: var(--gse-core-mineral-700);
    +   --gse-semantic-background-system-customAccents-bold-accent7: var(--gse-core-plum-700);
    +   --gse-semantic-background-system-customAccents-bold-accent8: var(--gse-core-raspberry-800);
    +   --gse-semantic-background-system-customAccents-bold-accent9: var(--gse-core-coral-600);
    +   --gse-semantic-background-system-customAccents-bold-accent10: var(--gse-core-genesysOrange-700);
    +   --gse-semantic-background-system-customAccents-bold-accent11: var(--gse-core-mango-600);
    +   --gse-semantic-background-system-customAccents-bold-accent12: var(--gse-core-island-300);
    +   --gse-semantic-background-system-customAccents-bold-accent13: var(--gse-core-mineral-600);
    +   --gse-semantic-background-system-customAccents-subtle-accent1: var(--gse-core-genesysNavy-300);
    +   --gse-semantic-background-system-customAccents-subtle-accent2: var(--gse-core-haze-400);
    +   --gse-semantic-background-system-customAccents-subtle-accent3: var(--gse-core-jade-200);
    +   --gse-semantic-background-system-customAccents-subtle-accent4: var(--gse-core-island-300);
    +   --gse-semantic-background-system-customAccents-subtle-accent5: var(--gse-core-pear-400);
    +   --gse-semantic-background-system-customAccents-subtle-accent6: var(--gse-core-mineral-400);
    +   --gse-semantic-background-system-customAccents-subtle-accent7: var(--gse-core-plum-400);
    +   --gse-semantic-background-system-customAccents-subtle-accent8: var(--gse-core-raspberry-400);
    +   --gse-semantic-background-system-customAccents-subtle-accent9: var(--gse-core-coral-400);
    +   --gse-semantic-background-system-customAccents-subtle-accent10: var(--gse-core-genesysOrange-200);
    +   --gse-semantic-background-system-customAccents-subtle-accent11: var(--gse-core-mango-400);
    +   --gse-semantic-foreground-container-highEmphasis: var(--gse-core-haze-900);
    +   --gse-semantic-foreground-container-midEmphasis: var(--gse-core-haze-800);
    +   --gse-semantic-foreground-container-lowEmphasis: var(--gse-core-haze-700);
    +   --gse-semantic-foreground-interactive-link-default: var(--gse-core-azureBlue-600);
    +   --gse-semantic-foreground-interactive-link-active: var(--gse-core-azureBlue-800);
    +   --gse-semantic-foreground-interactive-link-hover: var(--gse-core-azureBlue-700);
    +   --gse-semantic-foreground-interactive-link-visited: var(--gse-core-genesysNavy-600);
    +   --gse-semantic-foreground-container-highContrast-highEmphasis: var(--gse-core-white);
    +   --gse-semantic-foreground-container-highContrast-midEmphasis: var(--gse-core-haze-150);
    +   --gse-semantic-foreground-container-highContrast-lowEmphasis: var(--gse-core-haze-300);
    +   --gse-semantic-foreground-container-highContrast-brand: var(--gse-core-brand-10);
    +   --gse-semantic-foreground-interactive-primary-default: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-primary-active: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-primary-hover: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-secondary-default: var(--gse-core-azureBlue-600);
    +   --gse-semantic-foreground-interactive-secondary-active: var(--gse-core-azureBlue-800);
    +   --gse-semantic-foreground-interactive-secondary-hover: var(--gse-core-azureBlue-700);
    +   --gse-semantic-foreground-interactive-tertiary-default: var(--gse-core-azureBlue-600);
    +   --gse-semantic-foreground-interactive-tertiary-active: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-tertiary-hover: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-ghost-default: var(--gse-core-azureBlue-600);
    +   --gse-semantic-foreground-interactive-ghost-active: var(--gse-core-azureBlue-800);
    +   --gse-semantic-foreground-interactive-ghost-hover: var(--gse-core-azureBlue-700);
    +   --gse-semantic-foreground-interactive-subtle-default: var(--gse-core-haze-800);
    +   --gse-semantic-foreground-interactive-subtle-active: var(--gse-core-haze-900);
    +   --gse-semantic-foreground-interactive-subtle-hover: var(--gse-core-haze-850);
    +   --gse-semantic-foreground-interactive-danger-default: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-danger-active: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-danger-hover: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-indicator-default: var(--gse-core-azureBlue-400);
    +   --gse-semantic-foreground-formControl-textInput-placeholder: var(--gse-core-haze-700);
    +   --gse-semantic-foreground-formControl-textInput-populated: var(--gse-core-haze-900);
    +   --gse-semantic-foreground-formControl-textInput-icon: var(--gse-core-haze-700);
    +   --gse-semantic-foreground-formControl-clickInput-enabled: var(--gse-core-haze-500);
    +   --gse-semantic-foreground-formControl-clickInput-selected: var(--gse-core-azureBlue-600);
    +   --gse-semantic-foreground-formControl-clickInput-hover: var(--gse-core-azureBlue-700);
    +   --gse-semantic-foreground-formControl-clickInput-active: var(--gse-core-azureBlue-800);
    +   --gse-semantic-foreground-formControl-clickInput-error: var(--gse-core-pepper-600);
    +   --gse-semantic-foreground-formControl-label-default: var(--gse-core-haze-900);
    +   --gse-semantic-foreground-formControl-label-requiredAccent: var(--gse-core-pepper-600);
    +   --gse-semantic-foreground-formControl-label-optionalAccent: var(--gse-core-haze-800);
    +   --gse-semantic-foreground-formControl-label-tooltip: var(--gse-core-haze-800);
    +   --gse-semantic-foreground-formControl-helpText-default: var(--gse-core-haze-700);
    +   --gse-semantic-foreground-formControl-helpText-error: var(--gse-core-pepper-600);
    +   --gse-semantic-foreground-system-info-highEmphasis: var(--gse-core-haze-900);
    +   --gse-semantic-foreground-system-info-accent: var(--gse-core-genesysNavy-600);
    +   --gse-semantic-foreground-system-success-highEmphasis: var(--gse-core-haze-900);
    +   --gse-semantic-foreground-system-success-accent: var(--gse-core-emerald-700);
    +   --gse-semantic-foreground-system-warning-highEmphasis: var(--gse-core-haze-900);
    +   --gse-semantic-foreground-system-warning-accent: var(--gse-core-honey-700);
    +   --gse-semantic-foreground-system-error-highEmphasis: var(--gse-core-haze-900);
    +   --gse-semantic-foreground-system-error-accent: var(--gse-core-pepper-600);
    +   --gse-semantic-foreground-system-customAccents-light: var(--gse-core-white);
    +   --gse-semantic-border-container-edges-highEmphasis: var(--gse-core-haze-850);
    +   --gse-semantic-border-container-edges-hover: var(--gse-core-azureBlue-400);
    +   --gse-semantic-border-container-edges-enabled: var(--gse-core-azureBlue-600);
    +   --gse-semantic-border-container-edges-active: var(--gse-core-azureBlue-700);
    +   --gse-semantic-border-container-edges-default: var(--gse-core-haze-300);
    +   --gse-semantic-border-container-edges-error: var(--gse-core-pepper-500);
    +   --gse-semantic-border-container-edges-defaultLight: var(--gse-core-genesysNavy-200);
    +   --gse-semantic-border-container-edges-lowEmphasis: var(--gse-core-haze-700);
    +   --gse-semantic-border-container-edges-midEmphasis: var(--gse-core-azureBlue-300);
    +   --gse-semantic-border-container-edges-dataTable-default: var(--gse-core-haze-200);
    +   --gse-semantic-border-container-edges-dataTable-divider: var(--gse-core-haze-150);
    +   --gse-semantic-border-interactive-primary-divider: var(--gse-core-white);
    +   --gse-semantic-border-interactive-secondary-divider: var(--gse-core-white);
    +   --gse-semantic-border-interactive-tertiary-divider: var(--gse-core-azureBlue-600);
    +   --gse-semantic-border-interactive-danger-divider: var(--gse-core-white);
    +   --gse-semantic-border-container-highConstrast-default: var(--gse-core-haze-700);
    +   --gse-semantic-border-container-highConstrast-enabled: var(--gse-core-azureBlue-600);
    +   --gse-semantic-border-container-highConstrast-hover: var(--gse-core-azureBlue-800);
    +   --gse-semantic-border-container-highConstrast-active: var(--gse-core-azureBlue-700);
    +   --gse-semantic-border-formControl-textInput-default: var(--gse-core-haze-500);
    +   --gse-semantic-border-formControl-textInput-hover: var(--gse-core-azureBlue-700);
    +   --gse-semantic-border-formControl-textInput-active: var(--gse-core-azureBlue-800);
    +   --gse-semantic-border-formControl-textInput-error: var(--gse-core-pepper-500);
    +   --gse-semantic-border-system-info: var(--gse-core-genesysNavy-200);
    +   --gse-semantic-border-system-warning: var(--gse-core-honey-200);
    +   --gse-semantic-border-system-success: var(--gse-core-emerald-200);
    +   --gse-semantic-border-system-error: var(--gse-core-pepper-200);
    +   --gse-semantic-border-system-primary: var(--gse-core-azureBlue-300);
    +   --gse-semantic-charts-categoricalData-subtle-default: var(--gse-core-haze-200);
    +   --gse-semantic-charts-categoricalData-category2-default: var(--gse-core-mineral-600);
    +   --gse-semantic-charts-categoricalData-category2-shading: #abcbec;
    +   --gse-semantic-charts-categoricalData-category8-default: var(--gse-core-pear-400);
    +   --gse-semantic-charts-categoricalData-category8-shading: #e2eecb;
    +   --gse-semantic-charts-categoricalData-category1-default: var(--gse-core-island-700);
    +   --gse-semantic-charts-categoricalData-category1-shading: #82b1c2;
    +   --gse-semantic-charts-categoricalData-category10-default: var(--gse-core-genesysNavy-700);
    +   --gse-semantic-charts-categoricalData-category10-shading: #939db9;
    +   --gse-semantic-charts-categoricalData-category9-default: var(--gse-core-jade-600);
    +   --gse-semantic-charts-categoricalData-category9-shading: #aae2d5;
    +   --gse-semantic-charts-categoricalData-category6-default: var(--gse-core-genesysOrange-200);
    +   --gse-semantic-charts-categoricalData-category6-shading: #ffdad1;
    +   --gse-semantic-charts-categoricalData-category4-default: var(--gse-core-raspberry-800);
    +   --gse-semantic-charts-categoricalData-category4-shading: #c49cbd;
    +   --gse-semantic-charts-categoricalData-category5-default: var(--gse-core-coral-600);
    +   --gse-semantic-charts-categoricalData-category5-shading: #ffadbb;
    +   --gse-semantic-charts-categoricalData-category3-default: var(--gse-core-plum-600);
    +   --gse-semantic-charts-categoricalData-category3-shading: #d5baff;
    +   --gse-semantic-charts-categoricalData-category7-default: var(--gse-core-mango-600);
    +   --gse-semantic-charts-categoricalData-category7-shading: #ffe2a8;
    +   --gse-semantic-charts-numericalData-singleColor-level1: var(--gse-core-island-100);
    +   --gse-semantic-charts-numericalData-singleColor-level2: var(--gse-core-island-200);
    +   --gse-semantic-charts-numericalData-singleColor-level3: var(--gse-core-island-300);
    +   --gse-semantic-charts-numericalData-singleColor-level4: var(--gse-core-island-400);
    +   --gse-semantic-charts-numericalData-singleColor-level5: var(--gse-core-island-500);
    +   --gse-semantic-charts-numericalData-singleColor-level6: var(--gse-core-island-600);
    +   --gse-semantic-charts-numericalData-singleColor-level7: var(--gse-core-island-700);
    +   --gse-semantic-charts-numericalData-singleColor-level8: var(--gse-core-island-800);
    +   --gse-semantic-charts-numericalData-singleColor-level9: var(--gse-core-island-950);
    +   --gse-semantic-charts-numericalData-singleColor-level10: #052a38;
    +   --gse-semantic-charts-numericalData-multiColor-green: var(--gse-core-island-300);
    +   --gse-semantic-charts-numericalData-multiColor-red: var(--gse-core-coral-400);
    + }
    + 
    + /* === 4. Semantic colour, dark === */
    + [flare-mode="dark"] {
    +   --gse-semantic-background-interactive-secondary-default: var(--gse-core-primary-40d);
    +   --gse-semantic-background-interactive-secondary-hover: var(--gse-core-primary-50d);
    +   --gse-semantic-background-interactive-secondary-active: var(--gse-core-primary-60d);
    +   --gse-semantic-background-interactive-ghost-hover: var(--gse-core-primary-50d);
    +   --gse-semantic-background-interactive-ghost-active: var(--gse-core-primary-60d);
    +   --gse-semantic-background-interactive-subtle-default: #131315;
    +   --gse-semantic-background-interactive-subtle-hover: var(--gse-core-primary-50d);
    +   --gse-semantic-background-interactive-subtle-active: var(--gse-core-primary-60d);
    +   --gse-semantic-background-interactive-danger-default: var(--gse-core-pepper-700);
    +   --gse-semantic-background-interactive-danger-hover: var(--gse-core-pepper-500);
    +   --gse-semantic-background-container-page-default: var(--gse-core-haze-900);
    +   --gse-semantic-background-container-page-tonalSubtle: var(--gse-core-haze-950);
    +   --gse-semantic-background-container-page-tonalMedium: #131315;
    +   --gse-semantic-background-container-page-tonalHigh: var(--gse-core-primary-50d);
    +   --gse-semantic-background-container-elevated-default: var(--gse-core-haze-900);
    +   --gse-semantic-background-container-elevated-hover: var(--gse-core-primary-40d);
    +   --gse-semantic-background-container-elevated-active: var(--gse-core-primary-50d);
    +   --gse-semantic-background-container-elevated-error: var(--gse-core-pepper-900);
    +   --gse-semantic-background-container-elevated-header: var(--gse-core-haze-850);
    +   --gse-semantic-background-container-elevated-activeSubtle: var(--gse-core-primary-50d);
    +   --gse-semantic-background-container-highConstrast-default: var(--gse-core-white);
    +   --gse-semantic-background-container-highConstrast-hover: var(--gse-core-azureBlue-100);
    +   --gse-semantic-background-container-highConstrast-active: var(--gse-core-azureBlue-200);
    +   --gse-semantic-background-formControl-textInput-track: var(--gse-core-haze-950);
    +   --gse-semantic-background-formControl-clickInput-track: var(--gse-core-haze-600);
    +   --gse-semantic-background-formControl-clickInput-tonalMedium: var(--gse-core-pepper-900);
    +   --gse-semantic-background-formControl-clickInput-tonalSubtle: #2d070e;
    +   --gse-semantic-background-formControl-clickInput-tonalMediumVariant2: var(--gse-core-honey-800);
    +   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant2: var(--gse-core-honey-900);
    +   --gse-semantic-background-formControl-clickInput-tonalMediumVariant3: var(--gse-core-emerald-800);
    +   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant3: #02241a;
    +   --gse-semantic-background-formControl-clickInput-tonalMediumVariant4: var(--gse-core-genesysNavy-700);
    +   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant4: var(--gse-core-genesysNavy-900);
    +   --gse-semantic-background-formControl-clickInput-tonalMediumVariant5: var(--gse-core-azureBlue-800);
    +   --gse-semantic-background-formControl-clickInput-tonalSubtleVariant5: var(--gse-core-azureBlue-800);
    +   --gse-semantic-background-system-status-onQueue: var(--gse-core-azureBlue-500);
    +   --gse-semantic-background-system-status-availableReducedVariant2: #1d624f;
    +   --gse-semantic-background-system-status-busyReducedVariant2: #742737;
    +   --gse-semantic-background-system-status-awayReducedVariant2: #7c6934;
    +   --gse-semantic-background-system-status-onQueueReducedVariant2: #2a3b6d;
    +   --gse-semantic-background-system-status-offlineReducedVariant2: #4e5056;
    +   --gse-semantic-background-system-status-outOfOfficeReducedVariant2: #62375d;
    +   --gse-semantic-background-system-progressAndLoading-default: var(--gse-core-primary-40d);
    +   --gse-semantic-background-system-progressAndLoading-progressed: var(--gse-core-azureBlue-400);
    +   --gse-semantic-background-system-customAccents-bold-accent1: var(--gse-core-genesysNavy-600);
    +   --gse-semantic-background-system-customAccents-bold-accent2: var(--gse-core-haze-700);
    +   --gse-semantic-background-system-customAccents-bold-accent3: var(--gse-core-jade-800);
    +   --gse-semantic-background-system-customAccents-bold-accent6: var(--gse-core-mineral-900);
    +   --gse-semantic-background-system-customAccents-bold-accent7: var(--gse-core-plum-800);
    +   --gse-semantic-background-system-customAccents-bold-accent9: var(--gse-core-coral-800);
    +   --gse-semantic-background-system-customAccents-bold-accent11: var(--gse-core-mango-900);
    +   --gse-semantic-background-system-customAccents-bold-accent12: var(--gse-core-120d);
    +   --gse-semantic-background-system-customAccents-bold-accent13: var(--gse-core-mineral-800);
    +   --gse-semantic-background-system-customAccents-subtle-accent1: var(--gse-core-genesysNavy-800);
    +   --gse-semantic-background-system-customAccents-subtle-accent2: var(--gse-core-haze-850);
    +   --gse-semantic-background-system-customAccents-subtle-accent3: #193b33;
    +   --gse-semantic-background-system-customAccents-subtle-accent4: var(--gse-core-island-900);
    +   --gse-semantic-background-system-customAccents-subtle-accent5: #303b19;
    +   --gse-semantic-background-system-customAccents-subtle-accent6: #1a2e41;
    +   --gse-semantic-background-system-customAccents-subtle-accent7: var(--gse-core-plum-950);
    +   --gse-semantic-background-system-customAccents-subtle-accent8: #451c3e;
    +   --gse-semantic-background-system-customAccents-subtle-accent9: #4d1c24;
    +   --gse-semantic-background-system-customAccents-subtle-accent10: var(--gse-core-genesysOrange-800);
    +   --gse-semantic-background-system-customAccents-subtle-accent11: #4d3b18;
    +   --gse-semantic-foreground-container-highEmphasis: var(--gse-core-white);
    +   --gse-semantic-foreground-container-midEmphasis: var(--gse-core-haze-400);
    +   --gse-semantic-foreground-container-lowEmphasis: var(--gse-core-haze-300);
    +   --gse-semantic-foreground-interactive-link-default: var(--gse-core-azureBlue-300);
    +   --gse-semantic-foreground-interactive-link-active: var(--gse-core-azureBlue-100);
    +   --gse-semantic-foreground-interactive-link-hover: var(--gse-core-azureBlue-200);
    +   --gse-semantic-foreground-interactive-link-visited: var(--gse-core-genesysNavy-400);
    +   --gse-semantic-foreground-container-highContrast-highEmphasis: var(--gse-core-haze-950);
    +   --gse-semantic-foreground-container-highContrast-midEmphasis: var(--gse-core-haze-850);
    +   --gse-semantic-foreground-container-highContrast-lowEmphasis: var(--gse-core-haze-800);
    +   --gse-semantic-foreground-interactive-secondary-default: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-secondary-active: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-secondary-hover: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-tertiary-default: var(--gse-core-azureBlue-200);
    +   --gse-semantic-foreground-interactive-tertiary-hover: var(--gse-core-azureBlue-100);
    +   --gse-semantic-foreground-interactive-ghost-default: var(--gse-core-azureBlue-200);
    +   --gse-semantic-foreground-interactive-ghost-active: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-ghost-hover: var(--gse-core-azureBlue-100);
    +   --gse-semantic-foreground-interactive-subtle-default: var(--gse-core-haze-400);
    +   --gse-semantic-foreground-interactive-subtle-active: var(--gse-core-white);
    +   --gse-semantic-foreground-interactive-subtle-hover: var(--gse-core-haze-200);
    +   --gse-semantic-foreground-formControl-textInput-placeholder: var(--gse-core-haze-300);
    +   --gse-semantic-foreground-formControl-textInput-populated: var(--gse-core-white);
    +   --gse-semantic-foreground-formControl-textInput-icon: var(--gse-core-haze-300);
    +   --gse-semantic-foreground-formControl-clickInput-enabled: var(--gse-core-haze-600);
    +   --gse-semantic-foreground-formControl-clickInput-selected: var(--gse-core-azureBlue-400);
    +   --gse-semantic-foreground-formControl-clickInput-hover: var(--gse-core-azureBlue-300);
    +   --gse-semantic-foreground-formControl-clickInput-active: var(--gse-core-azureBlue-200);
    +   --gse-semantic-foreground-formControl-clickInput-error: var(--gse-core-pepper-400);
    +   --gse-semantic-foreground-formControl-label-default: var(--gse-core-white);
    +   --gse-semantic-foreground-formControl-label-requiredAccent: var(--gse-core-pepper-400);
    +   --gse-semantic-foreground-formControl-label-optionalAccent: var(--gse-core-haze-400);
    +   --gse-semantic-foreground-formControl-label-tooltip: var(--gse-core-haze-400);
    +   --gse-semantic-foreground-formControl-helpText-default: var(--gse-core-haze-300);
    +   --gse-semantic-foreground-formControl-helpText-error: var(--gse-core-pepper-400);
    +   --gse-semantic-foreground-system-info-highEmphasis: var(--gse-core-white);
    +   --gse-semantic-foreground-system-info-accent: var(--gse-core-genesysNavy-500);
    +   --gse-semantic-foreground-system-success-highEmphasis: var(--gse-core-white);
    +   --gse-semantic-foreground-system-success-accent: var(--gse-core-emerald-500);
    +   --gse-semantic-foreground-system-warning-highEmphasis: var(--gse-core-white);
    +   --gse-semantic-foreground-system-warning-accent: var(--gse-core-honey-500);
    +   --gse-semantic-foreground-system-error-highEmphasis: var(--gse-core-white);
    +   --gse-semantic-foreground-system-error-accent: var(--gse-core-pepper-400);
    +   --gse-semantic-border-container-edges-highEmphasis: var(--gse-core-haze-200);
    +   --gse-semantic-border-container-edges-hover: var(--gse-core-azureBlue-500);
    +   --gse-semantic-border-container-edges-active: var(--gse-core-azureBlue-400);
    +   --gse-semantic-border-container-edges-default: var(--gse-core-haze-800);
    +   --gse-semantic-border-container-edges-error: var(--gse-core-pepper-700);
    +   --gse-semantic-border-container-edges-defaultLight: #ffffff;
    +   --gse-semantic-border-container-edges-dataTable-default: var(--gse-core-haze-850);
    +   --gse-semantic-border-container-edges-dataTable-divider: var(--gse-core-haze-800);
    +   --gse-semantic-border-interactive-primary-divider: var(--gse-core-haze-950);
    +   --gse-semantic-border-interactive-secondary-divider: var(--gse-core-haze-950);
    +   --gse-semantic-border-interactive-tertiary-divider: var(--gse-core-azureBlue-200);
    +   --gse-semantic-border-interactive-danger-divider: var(--gse-core-haze-950);
    +   --gse-semantic-border-container-highConstrast-default: var(--gse-core-haze-300);
    +   --gse-semantic-border-container-highConstrast-hover: var(--gse-core-azureBlue-700);
    +   --gse-semantic-border-container-highConstrast-active: var(--gse-core-azureBlue-400);
    +   --gse-semantic-border-formControl-textInput-default: var(--gse-core-haze-600);
    +   --gse-semantic-border-formControl-textInput-hover: var(--gse-core-azureBlue-300);
    +   --gse-semantic-border-formControl-textInput-active: var(--gse-core-azureBlue-200);
    +   --gse-semantic-border-system-info: var(--gse-core-genesysNavy-700);
    +   --gse-semantic-border-system-warning: var(--gse-core-honey-800);
    +   --gse-semantic-border-system-success: var(--gse-core-emerald-800);
    +   --gse-semantic-border-system-error: var(--gse-core-pepper-800);
    +   --gse-semantic-border-system-primary: var(--gse-core-azureBlue-800);
    +   --gse-semantic-charts-categoricalData-subtle-default: var(--gse-core-haze-600);
    +   --gse-semantic-charts-categoricalData-category2-default: var(--gse-core-mineral-700);
    +   --gse-semantic-charts-categoricalData-category2-shading: #3e6389;
    +   --gse-semantic-charts-categoricalData-category8-default: var(--gse-core-pear-600);
    +   --gse-semantic-charts-categoricalData-category8-shading: #7e9949;
    +   --gse-semantic-charts-categoricalData-category1-default: var(--gse-core-island-400);
    +   --gse-semantic-charts-categoricalData-category1-shading: #4793b0;
    +   --gse-semantic-charts-categoricalData-category10-default: var(--gse-core-genesysNavy-600);
    +   --gse-semantic-charts-categoricalData-category10-shading: #384773;
    +   --gse-semantic-charts-categoricalData-category9-shading: #489987;
    +   --gse-semantic-charts-categoricalData-category6-default: var(--gse-core-genesysOrange-600);
    +   --gse-semantic-charts-categoricalData-category6-shading: #9d331c;
    +   --gse-semantic-charts-categoricalData-category4-default: var(--gse-core-raspberry-600);
    +   --gse-semantic-charts-categoricalData-category4-shading: #af4f9f;
    +   --gse-semantic-charts-categoricalData-category5-shading: #c14e62;
    +   --gse-semantic-charts-categoricalData-category3-shading: #865fc2;
    +   --gse-semantic-charts-categoricalData-category7-shading: #c19946;
    +   --gse-semantic-charts-numericalData-singleColor-level1: var(--gse-core-island-50);
    +   --gse-semantic-charts-numericalData-singleColor-level2: var(--gse-core-island-100);
    +   --gse-semantic-charts-numericalData-singleColor-level3: var(--gse-core-island-200);
    +   --gse-semantic-charts-numericalData-singleColor-level4: var(--gse-core-island-300);
    +   --gse-semantic-charts-numericalData-singleColor-level5: var(--gse-core-island-400);
    +   --gse-semantic-charts-numericalData-singleColor-level6: var(--gse-core-island-500);
    +   --gse-semantic-charts-numericalData-singleColor-level7: var(--gse-core-island-600);
    +   --gse-semantic-charts-numericalData-singleColor-level8: var(--gse-core-island-700);
    +   --gse-semantic-charts-numericalData-singleColor-level9: var(--gse-core-island-800);
    +   --gse-semantic-charts-numericalData-singleColor-level10: var(--gse-core-island-900);
    +   --gse-semantic-charts-numericalData-multiColor-green: var(--gse-core-island-400);
    +   --gse-semantic-charts-numericalData-multiColor-red: var(--gse-core-coral-500);
    + }
    + 
    + /* === 5. Scales === */
    + :root {
    +   /* typography (B-foundations §2.2) */
    +   --gse-semantic-heading-xl-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-heading-xl-bold-fontWeight: 700; /* name derived by the documented rule */
    +   --gse-semantic-heading-xl-bold-fontSize: 36px; /* name derived by the documented rule */
    +   --gse-semantic-heading-xl-bold-lineHeight: 44px; /* name derived by the documented rule */
    +   --gse-semantic-heading-xl-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-heading-xl-semiBold-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-heading-xl-semiBold-fontSize: 36px; /* name derived by the documented rule */
    +   --gse-semantic-heading-xl-semiBold-lineHeight: 44px; /* name derived by the documented rule */
    +   --gse-semantic-heading-lg-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-heading-lg-bold-fontWeight: 700; /* name derived by the documented rule */
    +   --gse-semantic-heading-lg-bold-fontSize: 24px; /* name derived by the documented rule */
    +   --gse-semantic-heading-lg-bold-lineHeight: 32px; /* name derived by the documented rule */
    +   --gse-semantic-heading-lg-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-heading-lg-semiBold-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-heading-lg-semiBold-fontSize: 24px; /* name derived by the documented rule */
    +   --gse-semantic-heading-lg-semiBold-lineHeight: 32px; /* name derived by the documented rule */
    +   --gse-semantic-heading-md-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-heading-md-bold-fontWeight: 700; /* name derived by the documented rule */
    +   --gse-semantic-heading-md-bold-fontSize: 18px; /* name derived by the documented rule */
    +   --gse-semantic-heading-md-bold-lineHeight: 27px; /* name derived by the documented rule */
    +   --gse-semantic-heading-md-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-heading-md-semiBold-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-heading-md-semiBold-fontSize: 18px; /* name derived by the documented rule */
    +   --gse-semantic-heading-md-semiBold-lineHeight: 27px; /* name derived by the documented rule */
    +   --gse-semantic-heading-sm-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-heading-sm-bold-fontWeight: 700; /* name derived by the documented rule */
    +   --gse-semantic-heading-sm-bold-fontSize: 16px; /* name derived by the documented rule */
    +   --gse-semantic-heading-sm-bold-lineHeight: 24px; /* name derived by the documented rule */
    +   --gse-semantic-heading-sm-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-heading-sm-semiBold-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-heading-sm-semiBold-fontSize: 16px; /* name derived by the documented rule */
    +   --gse-semantic-heading-sm-semiBold-lineHeight: 24px; /* name derived by the documented rule */
    +   --gse-semantic-heading-xs-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-heading-xs-bold-fontWeight: 700; /* name derived by the documented rule */
    +   --gse-semantic-heading-xs-bold-fontSize: 14px; /* name derived by the documented rule */
    +   --gse-semantic-heading-xs-bold-lineHeight: 24px; /* name derived by the documented rule */
    +   --gse-semantic-heading-xs-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-heading-xs-semiBold-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-heading-xs-semiBold-fontSize: 14px; /* name derived by the documented rule */
    +   --gse-semantic-heading-xs-semiBold-lineHeight: 24px; /* name derived by the documented rule */
    +   --gse-semantic-heading-overline-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-heading-overline-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-heading-overline-fontSize: 12px; /* name derived by the documented rule */
    +   --gse-semantic-heading-overline-lineHeight: 16px; /* name derived by the documented rule */
    +   --gse-semantic-subheading-bold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-subheading-bold-fontWeight: 700; /* name derived by the documented rule */
    +   --gse-semantic-subheading-bold-fontSize: 14px; /* name derived by the documented rule */
    +   --gse-semantic-subheading-bold-lineHeight: 20px; /* name derived by the documented rule */
    +   --gse-semantic-subheading-semiBold-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-subheading-semiBold-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-subheading-semiBold-fontSize: 14px; /* name derived by the documented rule */
    +   --gse-semantic-subheading-semiBold-lineHeight: 20px; /* name derived by the documented rule */
    +   --gse-semantic-subheading-regular-fontFamily: Urbanist; /* name derived by the documented rule */
    +   --gse-semantic-subheading-regular-fontWeight: 400; /* name derived by the documented rule */
    +   --gse-semantic-subheading-regular-fontSize: 14px; /* name derived by the documented rule */
    +   --gse-semantic-subheading-regular-lineHeight: 20px; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-regular-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-regular-fontWeight: 400; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-regular-fontSize: 16px; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-regular-lineHeight: 24px; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-link-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-link-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-link-fontSize: 16px; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-link-lineHeight: 24px; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-bold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-bold-fontWeight: 700; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-bold-fontSize: 16px; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-bold-lineHeight: 24px; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-semiBold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-semiBold-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-semiBold-fontSize: 16px; /* name derived by the documented rule */
    +   --gse-semantic-body-lg-semiBold-lineHeight: 24px; /* name derived by the documented rule */
    +   --gse-semantic-body-md-regular-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-md-regular-fontWeight: 400; /* name derived by the documented rule */
    +   --gse-semantic-body-md-regular-fontSize: 14px; /* name derived by the documented rule */
    +   --gse-semantic-body-md-regular-lineHeight: 20px; /* name derived by the documented rule */
    +   --gse-semantic-body-md-link-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-md-link-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-body-md-link-fontSize: 14px; /* name derived by the documented rule */
    +   --gse-semantic-body-md-link-lineHeight: 20px; /* name derived by the documented rule */
    +   --gse-semantic-body-md-bold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-md-bold-fontWeight: 700; /* name derived by the documented rule */
    +   --gse-semantic-body-md-bold-fontSize: 14px; /* name derived by the documented rule */
    +   --gse-semantic-body-md-bold-lineHeight: 20px; /* name derived by the documented rule */
    +   --gse-semantic-body-md-semiBold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-md-semiBold-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-body-md-semiBold-fontSize: 14px; /* name derived by the documented rule */
    +   --gse-semantic-body-md-semiBold-lineHeight: 20px; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-regular-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-regular-fontWeight: 400; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-regular-fontSize: 12px; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-regular-lineHeight: 18px; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-link-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-link-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-link-fontSize: 12px; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-link-lineHeight: 18px; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-bold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-bold-fontWeight: 700; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-bold-fontSize: 12px; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-bold-lineHeight: 18px; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-semiBold-fontFamily: 'Noto Sans'; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-semiBold-fontWeight: 600; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-semiBold-fontSize: 12px; /* name derived by the documented rule */
    +   --gse-semantic-body-sm-semiBold-lineHeight: 18px; /* name derived by the documented rule */
    +   --gse-semantic-code-sm-regular-fontFamily: 'Noto Sans Mono'; /* name derived by the documented rule */
    +   --gse-semantic-code-sm-regular-fontWeight: 400; /* name derived by the documented rule */
    +   --gse-semantic-code-sm-regular-fontSize: 12px; /* name derived by the documented rule */
    +   --gse-semantic-code-sm-regular-lineHeight: 16px; /* name derived by the documented rule */
    +   --gse-semantic-typography-heading1-marginBottom: 48px;
    +   --gse-semantic-typography-heading2-marginBottom: 20px;
    +   --gse-semantic-typography-heading3-marginBottom: 16px;
    +   --gse-semantic-typography-heading4-marginBottom: 16px;
    +   /* spacing (B §3) */
    +   --gse-semantic-container-xl-gap: 24px; /* name derived by the documented rule */
    +   --gse-semantic-container-xl-padding: 32px; /* name derived by the documented rule */
    +   --gse-semantic-container-lg-gap: 16px; /* name derived by the documented rule */
    +   --gse-semantic-container-lg-padding: 24px; /* name derived by the documented rule */
    +   --gse-semantic-container-md-gap: 12px; /* name derived by the documented rule */
    +   --gse-semantic-container-md-padding: 16px; /* name derived by the documented rule */
    +   --gse-semantic-container-sm-gap: 8px; /* name derived by the documented rule */
    +   --gse-semantic-container-sm-padding: 12px;
    +   --gse-semantic-container-xs-gap: 4px; /* name derived by the documented rule */
    +   --gse-semantic-container-xs-padding: 8px; /* name derived by the documented rule */
    +   --gse-semantic-container-2xs-gap: 2px; /* name derived by the documented rule */
    +   --gse-semantic-container-2xs-padding: 2px; /* name derived by the documented rule */
    +   --gse-semantic-interactive-xl-gap: 12px; /* name derived by the documented rule */
    +   --gse-semantic-interactive-xl-padding: 16px; /* name derived by the documented rule */
    +   --gse-semantic-interactive-lg-gap: 8px; /* name derived by the documented rule */
    +   --gse-semantic-interactive-lg-padding: 12px; /* name derived by the documented rule */
    +   --gse-semantic-interactive-md-gap: 4px; /* name derived by the documented rule */
    +   --gse-semantic-interactive-md-padding: 8px; /* name derived by the documented rule */
    +   --gse-semantic-interactive-sm-gap: 2px; /* name derived by the documented rule */
    +   --gse-semantic-interactive-sm-padding: 4px; /* name derived by the documented rule */
    +   --gse-semantic-interactive-xs-padding: 2px; /* name derived by the documented rule */
    +   --gse-semantic-formField-gap: 4px; /* name derived by the documented rule */
    +   --gse-semantic-formField-padding: 8px; /* name derived by the documented rule */
    +   --gse-semantic-formControl-textInput-md-padding: 12px; /* name derived by the documented rule */
    +   --gse-semantic-formControl-textInput-sm-padding: 8px; /* name derived by the documented rule */
    +   --gse-semantic-formControl-clickInput-gap: 8px; /* name derived by the documented rule */
    +   --gse-semantic-formControl-clickInput-padding: 4px; /* name derived by the documented rule */
    +   --gse-semantic-formControl-groupedInput-gap: 8px; /* name derived by the documented rule */
    +   --gse-semantic-divider-md-padding: 4px; /* name derived by the documented rule */
    +   --gse-semantic-divider-lg-margin: 8px; /* name derived by the documented rule */
    +   --gse-semantic-divider-md-margin: 4px; /* name derived by the documented rule */
    +   --gse-semantic-divider-sm-margin: 2px; /* name derived by the documented rule */
    +   --gse-semantic-divider-xs-margin: 1px; /* name derived by the documented rule */
    +   --gse-semantic-focusOutline-offset: 1px; /* name derived by the documented rule */
    +   /* size (B §4) */
    +   --gse-semantic-size-container-xl: 48px; /* name derived by the documented rule */
    +   --gse-semantic-size-container-lg: 40px; /* name derived by the documented rule */
    +   --gse-semantic-size-container-md: 32px; /* name derived by the documented rule */
    +   --gse-semantic-size-container-sm-height: 32px; /* name derived by the documented rule */
    +   --gse-semantic-size-container-sm-minHeight: 20px; /* name derived by the documented rule */
    +   --gse-semantic-size-container-xs-height: 20px; /* name derived by the documented rule */
    +   --gse-semantic-size-container-xs-minHeight: 16px; /* name derived by the documented rule */
    +   --gse-semantic-size-container-2xs: 12px; /* name derived by the documented rule */
    +   --gse-semantic-size-container-3xs: 8px; /* name derived by the documented rule */
    +   --gse-semantic-size-container-4xs: 4px; /* name derived by the documented rule */
    +   --gse-semantic-size-interactive-xl: 40px; /* name derived by the documented rule */
    +   --gse-semantic-size-interactive-md: 32px; /* name derived by the documented rule */
    +   --gse-semantic-size-interactive-sm: 24px; /* name derived by the documented rule */
    +   --gse-semantic-size-interactive-xs: 20px; /* name derived by the documented rule */
    +   --gse-semantic-size-formControl-textInput-lg-height: 98px; /* name derived by the documented rule */
    +   --gse-semantic-size-formControl-textInput-md-height: 32px; /* name derived by the documented rule */
    +   --gse-semantic-size-formControl-clickInput-md: 32px; /* name derived by the documented rule */
    +   --gse-semantic-size-formControl-clickInput-sm: 16px; /* name derived by the documented rule */
    +   --gse-semantic-size-divider-width: 1px; /* name derived by the documented rule */
    +   --gse-semantic-size-divider-trackHeight: 4px; /* name derived by the documented rule */
    +   --gse-semantic-size-divider-tabIndicatorWidth: 2px; /* name derived by the documented rule */
    +   --gse-semantic-size-assets-xs: 8px; /* name derived by the documented rule */
    +   --gse-semantic-size-assets-sm: 16px; /* name derived by the documented rule */
    +   --gse-semantic-size-assets-md: 24px; /* name derived by the documented rule */
    +   --gse-semantic-size-assets-lg: 32px; /* name derived by the documented rule */
    +   --gse-semantic-size-assets-xl: 48px; /* name derived by the documented rule */
    +   /* radius (B §7.1) */
    +   --gse-semantic-radius-container-sm: 4px; /* name derived by the documented rule */
    +   --gse-semantic-radius-container-md: 8px; /* name derived by the documented rule */
    +   --gse-semantic-radius-container-lg: 16px; /* name derived by the documented rule */
    +   --gse-semantic-radius-container-full: 100%; /* name derived by the documented rule */
    +   --gse-semantic-radius-interactive-sm: 4px; /* name derived by the documented rule */
    +   --gse-semantic-radius-interactive-lg: 16px; /* name derived by the documented rule */
    +   --gse-semantic-radius-interactive-xl: 100%; /* name derived by the documented rule */
    +   --gse-semantic-radius-formControl-textInput-sm: 2px; /* name derived by the documented rule */
    +   --gse-semantic-radius-formControl-textInput-md: 4px; /* name derived by the documented rule */
    +   --gse-semantic-radius-formControl-textInput-lg: 8px; /* name derived by the documented rule */
    +   --gse-semantic-radius-focusOutline-xs: 2px; /* name derived by the documented rule */
    +   --gse-semantic-radius-focusOutline-sm: 4px; /* name derived by the documented rule */
    +   --gse-semantic-radius-focusOutline-md: 8px; /* name derived by the documented rule */
    +   --gse-semantic-radius-focusOutline-lg: 16px; /* name derived by the documented rule */
    +   --gse-semantic-radius-focusOutline-xl: 20px; /* name derived by the documented rule */
    +   --gse-semantic-radius-focusOutline-full: 100%; /* name derived by the documented rule */
    +   /* border (B §7.2) */
    +   --gse-semantic-borderWidth-container-edges: 1px; /* name derived by the documented rule */
    +   --gse-semantic-borderWidth-container-divider: 1px; /* name derived by the documented rule */
    +   --gse-semantic-borderWidth-focusOutline-sm: 1px; /* name derived by the documented rule */
    +   --gse-semantic-borderWidth-focusOutline-md: 2px; /* name derived by the documented rule */
    +   --gse-semantic-borderWidth-formControl-textInput-edges: 1px; /* name derived by the documented rule */
    +   --gse-semantic-borderWidth-formControl-textInput-divider: 1px; /* name derived by the documented rule */
    +   --gse-semantic-borderWidth-formControl-clickInput-handle: 2px; /* name derived by the documented rule */
    +   --gse-semantic-borderWidth-interactive-divider-lg: 2px; /* name derived by the documented rule */
    +   --gse-semantic-borderWidth-interactive-divider-sm: 1px; /* name derived by the documented rule */
    +   --gse-semantic-borderWidth-interactive-edges: 1px; /* name derived by the documented rule */
    +   /* elevation (B §6) */
    +   --gse-semantic-elevation-0Page: 0;
    +   --gse-semantic-elevation-1Card: 1;
    +   --gse-semantic-elevation-2SidePanel: 100;
    +   --gse-semantic-elevation-3GlobalNavigation: 200;
    +   --gse-semantic-elevation-4Copilot: 300;
    +   --gse-semantic-elevation-5Shroud: 400;
    +   --gse-semantic-elevation-6Modal: 401;
    +   --gse-semantic-elevation-7Menu: 500;
    +   --gse-semantic-elevation-8DraggedItem: 600;
    +   --gse-semantic-elevation-9Toast: 700;
    +   --gse-semantic-elevation-10Tooltip: 800;
    +   /* layout (B §5 / E / G) */
    +   --gse-semantic-grid-desktop-columns: 12; /* name derived by the documented rule */
    +   --gse-semantic-grid-desktop-margin: 24px; /* name derived by the documented rule */
    +   --gse-semantic-grid-desktop-gutter: 16px; /* name derived by the documented rule */
    +   --gse-semantic-grid-dashboard-gutter: 24px; /* name derived by the documented rule */
    +   --gse-semantic-grid-mobile-columns: 4; /* name derived by the documented rule */
    +   --gse-semantic-grid-mobile-margin: 24px; /* name derived by the documented rule */
    +   --gse-semantic-grid-mobile-gutter: 12px; /* name derived by the documented rule */
    +   --gse-semantic-layout-appBar-height: 64px; /* name derived by the documented rule */
    +   --gse-semantic-layout-sideNav-width: 280px; /* name derived by the documented rule */
    +   --gse-semantic-layout-sideNav-widthTwoLevels: 580px; /* name derived by the documented rule */
    +   --gse-semantic-layout-sidePanel-widthSm: 400px; /* name derived by the documented rule */
    +   --gse-semantic-layout-sidePanel-widthMd: 560px; /* name derived by the documented rule */
    +   --gse-semantic-layout-sidePanel-widthLg: 960px; /* name derived by the documented rule */
    +   --gse-semantic-layout-form-maxWidth: 960px; /* name derived by the documented rule */
    + }
    + .flare-text-heading-xl-bold { font-family: var(--gse-semantic-heading-xl-bold-fontFamily); font-weight: var(--gse-semantic-heading-xl-bold-fontWeight); font-size: var(--gse-semantic-heading-xl-bold-fontSize); line-height: var(--gse-semantic-heading-xl-bold-lineHeight); }
    + .flare-text-heading-xl-semiBold { font-family: var(--gse-semantic-heading-xl-semiBold-fontFamily); font-weight: var(--gse-semantic-heading-xl-semiBold-fontWeight); font-size: var(--gse-semantic-heading-xl-semiBold-fontSize); line-height: var(--gse-semantic-heading-xl-semiBold-lineHeight); }
    + .flare-text-heading-lg-bold { font-family: var(--gse-semantic-heading-lg-bold-fontFamily); font-weight: var(--gse-semantic-heading-lg-bold-fontWeight); font-size: var(--gse-semantic-heading-lg-bold-fontSize); line-height: var(--gse-semantic-heading-lg-bold-lineHeight); }
    + .flare-text-heading-lg-semiBold { font-family: var(--gse-semantic-heading-lg-semiBold-fontFamily); font-weight: var(--gse-semantic-heading-lg-semiBold-fontWeight); font-size: var(--gse-semantic-heading-lg-semiBold-fontSize); line-height: var(--gse-semantic-heading-lg-semiBold-lineHeight); }
    + .flare-text-heading-md-bold { font-family: var(--gse-semantic-heading-md-bold-fontFamily); font-weight: var(--gse-semantic-heading-md-bold-fontWeight); font-size: var(--gse-semantic-heading-md-bold-fontSize); line-height: var(--gse-semantic-heading-md-bold-lineHeight); }
    + .flare-text-heading-md-semiBold { font-family: var(--gse-semantic-heading-md-semiBold-fontFamily); font-weight: var(--gse-semantic-heading-md-semiBold-fontWeight); font-size: var(--gse-semantic-heading-md-semiBold-fontSize); line-height: var(--gse-semantic-heading-md-semiBold-lineHeight); }
    + .flare-text-heading-sm-bold { font-family: var(--gse-semantic-heading-sm-bold-fontFamily); font-weight: var(--gse-semantic-heading-sm-bold-fontWeight); font-size: var(--gse-semantic-heading-sm-bold-fontSize); line-height: var(--gse-semantic-heading-sm-bold-lineHeight); }
    + .flare-text-heading-sm-semiBold { font-family: var(--gse-semantic-heading-sm-semiBold-fontFamily); font-weight: var(--gse-semantic-heading-sm-semiBold-fontWeight); font-size: var(--gse-semantic-heading-sm-semiBold-fontSize); line-height: var(--gse-semantic-heading-sm-semiBold-lineHeight); }
    + .flare-text-heading-xs-bold { font-family: var(--gse-semantic-heading-xs-bold-fontFamily); font-weight: var(--gse-semantic-heading-xs-bold-fontWeight); font-size: var(--gse-semantic-heading-xs-bold-fontSize); line-height: var(--gse-semantic-heading-xs-bold-lineHeight); }
    + .flare-text-heading-xs-semiBold { font-family: var(--gse-semantic-heading-xs-semiBold-fontFamily); font-weight: var(--gse-semantic-heading-xs-semiBold-fontWeight); font-size: var(--gse-semantic-heading-xs-semiBold-fontSize); line-height: var(--gse-semantic-heading-xs-semiBold-lineHeight); }
    + .flare-text-heading-overline { font-family: var(--gse-semantic-heading-overline-fontFamily); font-weight: var(--gse-semantic-heading-overline-fontWeight); font-size: var(--gse-semantic-heading-overline-fontSize); line-height: var(--gse-semantic-heading-overline-lineHeight); text-transform: uppercase; }
    + .flare-text-subheading-bold { font-family: var(--gse-semantic-subheading-bold-fontFamily); font-weight: var(--gse-semantic-subheading-bold-fontWeight); font-size: var(--gse-semantic-subheading-bold-fontSize); line-height: var(--gse-semantic-subheading-bold-lineHeight); }
    + .flare-text-subheading-semiBold { font-family: var(--gse-semantic-subheading-semiBold-fontFamily); font-weight: var(--gse-semantic-subheading-semiBold-fontWeight); font-size: var(--gse-semantic-subheading-semiBold-fontSize); line-height: var(--gse-semantic-subheading-semiBold-lineHeight); }
    + .flare-text-subheading-regular { font-family: var(--gse-semantic-subheading-regular-fontFamily); font-weight: var(--gse-semantic-subheading-regular-fontWeight); font-size: var(--gse-semantic-subheading-regular-fontSize); line-height: var(--gse-semantic-subheading-regular-lineHeight); }
    + .flare-text-body-lg-regular { font-family: var(--gse-semantic-body-lg-regular-fontFamily); font-weight: var(--gse-semantic-body-lg-regular-fontWeight); font-size: var(--gse-semantic-body-lg-regular-fontSize); line-height: var(--gse-semantic-body-lg-regular-lineHeight); }
    + .flare-text-body-lg-link { font-family: var(--gse-semantic-body-lg-link-fontFamily); font-weight: var(--gse-semantic-body-lg-link-fontWeight); font-size: var(--gse-semantic-body-lg-link-fontSize); line-height: var(--gse-semantic-body-lg-link-lineHeight); text-decoration: underline; }
    + .flare-text-body-lg-bold { font-family: var(--gse-semantic-body-lg-bold-fontFamily); font-weight: var(--gse-semantic-body-lg-bold-fontWeight); font-size: var(--gse-semantic-body-lg-bold-fontSize); line-height: var(--gse-semantic-body-lg-bold-lineHeight); }
    + .flare-text-body-lg-semiBold { font-family: var(--gse-semantic-body-lg-semiBold-fontFamily); font-weight: var(--gse-semantic-body-lg-semiBold-fontWeight); font-size: var(--gse-semantic-body-lg-semiBold-fontSize); line-height: var(--gse-semantic-body-lg-semiBold-lineHeight); }
    + .flare-text-body-md-regular { font-family: var(--gse-semantic-body-md-regular-fontFamily); font-weight: var(--gse-semantic-body-md-regular-fontWeight); font-size: var(--gse-semantic-body-md-regular-fontSize); line-height: var(--gse-semantic-body-md-regular-lineHeight); }
    + .flare-text-body-md-link { font-family: var(--gse-semantic-body-md-link-fontFamily); font-weight: var(--gse-semantic-body-md-link-fontWeight); font-size: var(--gse-semantic-body-md-link-fontSize); line-height: var(--gse-semantic-body-md-link-lineHeight); text-decoration: underline; }
    + .flare-text-body-md-bold { font-family: var(--gse-semantic-body-md-bold-fontFamily); font-weight: var(--gse-semantic-body-md-bold-fontWeight); font-size: var(--gse-semantic-body-md-bold-fontSize); line-height: var(--gse-semantic-body-md-bold-lineHeight); }
    + .flare-text-body-md-semiBold { font-family: var(--gse-semantic-body-md-semiBold-fontFamily); font-weight: var(--gse-semantic-body-md-semiBold-fontWeight); font-size: var(--gse-semantic-body-md-semiBold-fontSize); line-height: var(--gse-semantic-body-md-semiBold-lineHeight); }
    + .flare-text-body-sm-regular { font-family: var(--gse-semantic-body-sm-regular-fontFamily); font-weight: var(--gse-semantic-body-sm-regular-fontWeight); font-size: var(--gse-semantic-body-sm-regular-fontSize); line-height: var(--gse-semantic-body-sm-regular-lineHeight); }
    + .flare-text-body-sm-link { font-family: var(--gse-semantic-body-sm-link-fontFamily); font-weight: var(--gse-semantic-body-sm-link-fontWeight); font-size: var(--gse-semantic-body-sm-link-fontSize); line-height: var(--gse-semantic-body-sm-link-lineHeight); text-decoration: underline; }
    + .flare-text-body-sm-bold { font-family: var(--gse-semantic-body-sm-bold-fontFamily); font-weight: var(--gse-semantic-body-sm-bold-fontWeight); font-size: var(--gse-semantic-body-sm-bold-fontSize); line-height: var(--gse-semantic-body-sm-bold-lineHeight); }
    + .flare-text-body-sm-semiBold { font-family: var(--gse-semantic-body-sm-semiBold-fontFamily); font-weight: var(--gse-semantic-body-sm-semiBold-fontWeight); font-size: var(--gse-semantic-body-sm-semiBold-fontSize); line-height: var(--gse-semantic-body-sm-semiBold-lineHeight); }
    + .flare-text-code-sm-regular { font-family: var(--gse-semantic-code-sm-regular-fontFamily); font-weight: var(--gse-semantic-code-sm-regular-fontWeight); font-size: var(--gse-semantic-code-sm-regular-fontSize); line-height: var(--gse-semantic-code-sm-regular-lineHeight); }
    + 
    + /* === 6. Bridge to OutSystems UI variables === */
    + /* source: src/bridge.css */
    + /* Maps OutSystems UI variables (read from the Dev stylesheet, docs/outsystems-ui-variables.md) to Flare tokens.
    +    Declared on :root and on every [flare-mode] element, so the mapping is resolved again inside a scoped dark container (a var() in a custom property is resolved where it is declared). OutSystems UI hue scales
    +    (red, pink, grape ... yellow, 7 shades each) are not part of Spark's semantic palette and are left untouched. */
    + :root,
    + [flare-mode] {
    +   /* brand and interactive */
    +   --color-primary: var(--gse-semantic-background-interactive-primary-default);
    +   --color-primary-hover: var(--gse-semantic-background-interactive-primary-hover);
    +   --color-primary-selected: var(--gse-semantic-background-interactive-secondary-default); /* derived: OutSystems UI "selected" tint has no Spark token; secondary default is the nearest published tint */
    +   --color-primary-lightest: linear-gradient(var(--gse-semantic-background-interactive-secondary-default), var(--gse-semantic-background-interactive-secondary-default)); /* derived: same as primary-selected, kept as a gradient because OutSystems UI uses it as a background-image */
    +   --color-secondary: var(--gse-semantic-background-container-highConstrast-default); /* derived: no Spark "secondary brand colour"; the high-contrast surface is the closest dark anchor */
    +   --color-focus-outer: var(--gse-semantic-foreground-interactive-link-default); /* derived: Spark does not publish a focus colour; the link colour is used because it is the one published colour that flips to a readable tint in dark mode (QA DEF-10) */
    +   --color-focus-inner: var(--gse-semantic-background-container-page-default); /* derived: inner ring takes the page colour so it stays visible in dark mode */
    + 
    +   /* neutral scale 0 (lightest surface) to 10 (strongest text); flips in dark mode */
    +   --color-neutral-0: var(--gse-semantic-foreground-interactive-primary-default); /* derived: OutSystems UI uses neutral-0 both as a surface and as the text colour on coloured buttons; it is kept white in both modes so button text stays readable (QA DEF-09). Dark surfaces (cards, inputs) are restyled with the component slices S5-S7 */
    +   --color-neutral-1: var(--gse-semantic-background-container-page-tonalSubtle);
    +   --color-neutral-2: var(--gse-semantic-background-container-page-tonalMedium);
    +   --color-neutral-3: var(--gse-semantic-border-container-edges-dataTable-divider); /* derived: neutral steps 3-8 map by role (divider, edge, icon, text emphasis); Spark has no 11-step neutral scale */
    +   --color-neutral-4: var(--gse-semantic-border-container-edges-dataTable-default); /* derived: see neutral-3 */
    +   --color-neutral-5: var(--gse-semantic-border-container-edges-default); /* derived: see neutral-3 */
    +   --color-neutral-6: var(--gse-semantic-foreground-formControl-clickInput-enabled); /* derived: see neutral-3 */
    +   --color-neutral-7: var(--gse-semantic-foreground-container-lowEmphasis); /* derived: see neutral-3 */
    +   --color-neutral-8: var(--gse-semantic-foreground-container-midEmphasis); /* derived: see neutral-3 */
    +   --color-neutral-9: var(--gse-semantic-foreground-container-highEmphasis);
    +   --color-neutral-10: var(--gse-semantic-background-container-highConstrast-default); /* derived: see neutral-3 */
    + 
    +   /* feedback */
    +   --color-error: var(--gse-semantic-foreground-system-error-accent);
    +   --color-error-light: var(--gse-semantic-background-formControl-clickInput-tonalSubtle); /* derived: the Spark page prints these tonal pairs without a group name; identified by core palette family (pepper = error) */
    +   --color-warning: var(--gse-semantic-foreground-system-warning-accent);
    +   --color-warning-light: var(--gse-semantic-background-formControl-clickInput-tonalSubtleVariant2); /* derived: honey family = warning, see error-light */
    +   --color-success: var(--gse-semantic-foreground-system-success-accent);
    +   --color-success-light: var(--gse-semantic-background-formControl-clickInput-tonalSubtleVariant3); /* derived: emerald family = success, see error-light */
    +   --color-info: var(--gse-semantic-foreground-system-info-accent);
    +   --color-info-light: var(--gse-semantic-background-formControl-clickInput-tonalSubtleVariant5); /* derived: azure family = info, see error-light */
    + 
    +   /* page */
    +   --color-background-body: var(--gse-semantic-background-container-page-tonalSubtle);
    +   --color-background-login: var(--gse-semantic-background-container-page-default);
    +   --header-color: var(--gse-semantic-background-container-page-default); /* derived: Spark publishes no header colour; the page colour is used (app bar comes with S3) */
    + 
    +   /* typography sizes: Spark has 16/14/12 for body and 36 to 14 for headings */
    +   --font-size-display: var(--gse-semantic-heading-xl-bold-fontSize); /* derived: OutSystems UI "display" has no Spark name; heading/xl is the only 36px style */
    +   --font-size-h1: var(--gse-semantic-heading-md-bold-fontSize); /* Spark documents H1 = heading/md/bold (18px) */
    +   --font-size-h2: var(--gse-semantic-heading-sm-bold-fontSize);
    +   --font-size-h3: var(--gse-semantic-heading-xs-bold-fontSize);
    +   --font-size-h4: var(--gse-semantic-heading-xs-bold-fontSize); /* derived: Spark names only three heading levels for apps (H1-H3); xs is used for 4th to 6th level */
    +   --font-size-h5: var(--gse-semantic-heading-xs-bold-fontSize); /* derived: see h4 */
    +   --font-size-h6: var(--gse-semantic-heading-xs-bold-fontSize); /* derived: see h4 */
    +   --font-size-base: var(--gse-semantic-body-md-regular-fontSize); /* derived: OutSystems UI base is 16px, Spark's default paragraph is body/md 14px */
    +   --font-size-s: var(--gse-semantic-body-sm-regular-fontSize); /* derived: Spark has no size between 14 and 12 besides body/sm */
    +   --font-size-xs: var(--gse-semantic-body-sm-regular-fontSize); /* derived: see font-size-s */
    +   --font-regular: var(--gse-semantic-body-md-regular-fontWeight);
    +   --font-semi-bold: var(--gse-semantic-body-md-semiBold-fontWeight);
    +   --font-bold: var(--gse-semantic-body-md-bold-fontWeight);
    + 
    +   /* spacing */
    +   --space-xs: var(--gse-semantic-container-xs-gap);
    +   --space-s: var(--gse-semantic-container-xs-padding);
    +   --space-base: var(--gse-semantic-container-md-padding);
    +   --space-m: var(--gse-semantic-container-lg-padding);
    +   --space-l: var(--gse-semantic-container-xl-padding);
    +   --space-xl: var(--gse-semantic-size-container-lg); /* derived: Spark has no 40px spacing token; the 40px container size is the published 40 */
    +   --space-xxl: var(--gse-semantic-size-assets-xl); /* derived: Spark has no 48px spacing token; the 48px asset size is the published 48 */
    + 
    +   /* radius and borders */
    +   --border-radius-soft: var(--gse-semantic-radius-container-sm);
    +   --border-radius-rounded: var(--gse-semantic-radius-interactive-lg); /* derived: OutSystems UI "rounded" is a pill (100px); Spark's 16px tag radius is the nearest published pill */
    +   --border-radius-circle: var(--gse-semantic-radius-container-full); /* derived: Spark names the 100% radius "full", OutSystems UI "circle" */
    +   --border-size-s: var(--gse-semantic-borderWidth-container-edges);
    +   --border-size-m: var(--gse-semantic-borderWidth-focusOutline-md); /* derived: Spark has no 2px general border; the 2px focus outline width is the nearest published 2px */
    + 
    +   /* layout sizes */
    +   --header-size: var(--gse-semantic-layout-appBar-height);
    + }
    + /* Not bridged on purpose (Spark publishes no value): --shadow-xs..xl, --font-light, --border-size-l,
    +    --header-size-content, --bottom-bar-size, --footer-height, and --side-menu-size (OutSystems UI redeclares it on
    +    .layout-native.aside-visible/-expandable with a more specific selector; handled in S3 with the layout classes). They keep OutSystems UI's defaults. */
    + 
    + /* === 7. Base === */
    + /* source: src/base.css */
    + /* Base styles: colours (S1), typography and headings (S2). The page shell comes with S3. */
    + body {
    +   background-color: var(--gse-semantic-background-container-page-tonalSubtle);
    +   color: var(--gse-semantic-foreground-container-midEmphasis);
    +   font-family: var(--gse-semantic-body-md-regular-fontFamily), system-ui, sans-serif; /* derived: the system-ui fallback is ours, Spark names only the family */
    +   font-size: var(--gse-semantic-body-md-regular-fontSize);
    +   line-height: var(--gse-semantic-body-md-regular-lineHeight);
    +   font-weight: var(--gse-semantic-body-md-regular-fontWeight);
    + }
    + h1, h2, h3, h4, h5, h6 {
    +   font-family: var(--gse-semantic-heading-md-bold-fontFamily), system-ui, sans-serif; /* derived: fallback stack */
    +   font-weight: var(--gse-semantic-heading-md-bold-fontWeight);
    +   color: var(--gse-semantic-foreground-container-highEmphasis);
    + }
    + h1 { font-size: var(--gse-semantic-heading-md-bold-fontSize); line-height: var(--gse-semantic-heading-md-bold-lineHeight); margin-bottom: var(--gse-semantic-typography-heading1-marginBottom); } /* Spark: H1 = heading/md/bold, 48px below */
    + h2 { font-size: var(--gse-semantic-heading-sm-bold-fontSize); line-height: var(--gse-semantic-heading-sm-bold-lineHeight); margin-bottom: var(--gse-semantic-typography-heading2-marginBottom); } /* Spark: H2 = heading/sm/bold, 20px below */
    + h3 { font-size: var(--gse-semantic-heading-xs-bold-fontSize); line-height: var(--gse-semantic-heading-xs-bold-lineHeight); margin-bottom: var(--gse-semantic-typography-heading3-marginBottom); } /* Spark: H3 = heading/xs/bold, 16px below */
    + h4, h5, h6 { font-size: var(--gse-semantic-heading-xs-bold-fontSize); line-height: var(--gse-semantic-heading-xs-bold-lineHeight); margin-bottom: var(--gse-semantic-typography-heading3-marginBottom); } /* derived: Spark documents three app heading levels; 4th to 6th reuse heading/xs and the H3 margin */
    + b, strong { font-weight: var(--gse-semantic-body-md-bold-fontWeight); }
    + code, kbd, samp, pre {
    +   font-family: var(--gse-semantic-code-sm-regular-fontFamily), ui-monospace, monospace; /* derived: fallback stack */
    +   font-size: var(--gse-semantic-code-sm-regular-fontSize);
    +   line-height: var(--gse-semantic-code-sm-regular-lineHeight);
    + }
    + a {
    +   color: var(--gse-semantic-foreground-interactive-link-default);
    + }
    + a:hover {
    +   color: var(--gse-semantic-foreground-interactive-link-hover);
    + }
    + a:active {
    +   color: var(--gse-semantic-foreground-interactive-link-active);
    + }
    + a:visited {
    +   color: var(--gse-semantic-foreground-interactive-link-visited);
    + }
    + :focus-visible {
    +   outline: var(--gse-semantic-borderWidth-focusOutline-md) solid var(--gse-semantic-foreground-interactive-link-default); /* derived: Spark publishes the 2px width and 1px offset but no focus colour; the link colour flips to a readable tint in dark mode */
        outline-offset: var(--gse-semantic-focusOutline-offset);
      }
    ```

- **resource NotoSans-400.woff2**: added
- **resource NotoSans-600.woff2**: added
- **resource NotoSans-700.woff2**: added
- **resource NotoSansMono-400.woff2**: added
- **resource Urbanist-400.woff2**: added
- **resource Urbanist-600.woff2**: added
- **resource Urbanist-700.woff2**: added

## New check findings

No new findings.

Made by oml review 2.6.0.
