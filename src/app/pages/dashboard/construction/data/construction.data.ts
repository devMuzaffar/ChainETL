/*
   Construction Data

   Filter option lists and seeded Procore and Primavera P6 File-Triplet records
   kept separate from UI components and signal store logic.
*/

import {
  ConstructionFilterOption,
  ConstructionRecord,
  ConstructionSourceFilter,
  ConstructionTypeFilter,
} from '@app/core/models/construction.models';

// Filter Options
export const CONSTRUCTION_SOURCE_OPTIONS: readonly ConstructionFilterOption<ConstructionSourceFilter>[] = [
  { value: 'ALL', label: 'All sources' },
  { value: 'Procore', label: 'Procore' },
  { value: 'Primavera', label: 'Primavera' },
];

export const CONSTRUCTION_TYPE_OPTIONS: readonly ConstructionFilterOption<ConstructionTypeFilter>[] = [
  { value: 'ALL', label: 'All types' },
  { value: 'RFI', label: 'RFI' },
  { value: 'Change Order', label: 'Change Order' },
  { value: 'Submittal', label: 'Submittal' },
  { value: 'Schedule', label: 'Schedule' },
];

// Seed Records (storedSha256 is computed on store init via Web Crypto SHA-256)
export const SEED_CONSTRUCTION_RECORDS: readonly ConstructionRecord[] = [
  {
    id: 'RFI-042',
    sourceJobId: 'JOB-2404',
    source: 'Procore',
    recordType: 'RFI',
    title: 'Grid Line C Anchor Bolt Embedment Conflict',
    status: 'Open',
    custodian: 'Elena Vance, PE',
    createdAt: '2025-11-18T14:22:00Z',
    selectedForExport: true,
    costImpact: '+$18,400',
    scheduleImpact: '+3 days',
    parent: {
      projectName: 'Harbor Tower — Phase II',
      specSection: '05 12 00 — Structural Steel Framing',
      author: 'Marcus Delgado (Apex Steel)',
      sourceRef: 'procore://proj-88412/rfis/42',
      drawingRevisions: [
        {
          sheetNumber: 'S-204',
          revision: 'Rev 2',
          fileName: 'S-204_anchor_bolts_r2.pdf',
          uploadedAt: '2025-11-16T09:15:00Z',
        },
        {
          sheetNumber: 'S-205',
          revision: 'Rev 1',
          fileName: 'S-205_column_schedule_r1.pdf',
          uploadedAt: '2025-11-04T16:40:00Z',
        },
      ],
    },
    child: {
      summaryText:
        'Field survey at foundation piers C-3 through C-6 shows top rebar mat sits 2.5 inches higher than shown on Sheet S-204 Rev 2. Standard 18-inch hooked anchor bolts clash with #9 flexural bars and cannot reach specified embedment depth without field modification.',
      officialResponse:
        'Pending final structural stamp. Preliminary guidance allows shortening hook clearance by 0.75 inches only where epoxy-grouted dowels (Hilti HIT-RE 500) supplement shear transfer. Do not pour pier C-4 until revised sketch SK-S204A is issued.',
      comments: [
        {
          author: 'Marcus Delgado',
          timestamp: '2025-11-18T15:08:00Z',
          body: 'Rebar cage is already tied at C-3 and C-4. Pump truck standby cost begins Friday if hold remains.',
        },
        {
          author: 'Elena Vance, PE',
          timestamp: '2025-11-19T08:42:00Z',
          body: 'Coordinating with geotechnical reviewer today. Photos logged to daily field report #114.',
        },
        {
          author: 'Devon Patel',
          timestamp: '2025-11-19T11:19:00Z',
          body: 'Confirmed potential +3 day slip on Tower A steel erection sequence if pier pour shifts past Monday.',
        },
      ],
      approvalTrail: [
        {
          stage: 'Requested',
          actor: 'Marcus Delgado',
          role: 'Steel Subcontractor PM',
          timestamp: '2025-11-18T14:22:00Z',
          note: 'Submitted with laser survey overlay against S-204 Rev 2.',
        },
        {
          stage: 'Reviewed',
          actor: 'Elena Vance, PE',
          role: 'Lead Project Engineer',
          timestamp: '2025-11-19T08:45:00Z',
          note: 'Escalated to Structural EOR for epoxy dowel calculation.',
        },
      ],
    },
    preserved: {
      custodyPath: 'vault://chainetl/JOB-2404/triplets/RFI-042/payload.json',
      storedSha256: '',
      integrityStatus: 'UNCHECKED',
      rawPayload: {
        schema: 'procore.rfi.v2',
        id: 'RFI-042',
        sourceJobId: 'JOB-2404',
        project: 'Harbor Tower — Phase II',
        specSection: '05 12 00',
        status: 'Open',
        costImpact: '+$18,400',
        scheduleImpact: '+3 days',
        ballInCourt: 'Structural EOR',
        referencedSheets: ['S-204 Rev 2', 'S-205 Rev 1'],
        createdAt: '2025-11-18T14:22:00Z',
      },
    },
  },
  {
    id: 'CO-108',
    sourceJobId: 'JOB-2404',
    source: 'Procore',
    recordType: 'Change Order',
    title: 'Curtain Wall Thermal Break & Glazing Upgrade',
    status: 'Approved',
    custodian: 'Priya Nair',
    createdAt: '2025-11-12T10:05:00Z',
    selectedForExport: true,
    costImpact: '+$264,800',
    scheduleImpact: '+14 days',
    parent: {
      projectName: 'Harbor Tower — Phase II',
      specSection: '08 44 13 — Glazed Aluminum Curtain Walls',
      author: 'Priya Nair (Owner Rep)',
      sourceRef: 'procore://proj-88412/change-orders/108',
      drawingRevisions: [
        {
          sheetNumber: 'A-310',
          revision: 'Rev 4',
          fileName: 'A-310_curtain_wall_elevations_r4.pdf',
          uploadedAt: '2025-11-08T13:30:00Z',
        },
        {
          sheetNumber: 'A-512',
          revision: 'Rev 3',
          fileName: 'A-512_mullion_thermal_detail_r3.pdf',
          uploadedAt: '2025-11-09T17:02:00Z',
        },
      ],
    },
    child: {
      summaryText:
        'Revises exterior facade mullions on Levels 6 through 14 from standard aluminum framing to triple-pane low-E thermally broken units to meet updated municipal energy-code SHGC targets issued after permit approval.',
      officialResponse:
        'Approved as lump-sum Potential Change Order #084 conversion for $264,800 inclusive of factory re-tooling, mock-up testing, and air-freight expediting for south elevation corner bays. Contract Substantial Completion adjusted by +14 calendar days.',
      comments: [
        {
          author: 'Hannah Brooks',
          timestamp: '2025-11-10T16:12:00Z',
          body: 'Vendor pricing breakdown reconciled against original bid allowances. Overhead capped at 10%.',
        },
        {
          author: 'Priya Nair',
          timestamp: '2025-11-12T09:50:00Z',
          body: 'Owner contingency draw memo signed; proceed with fabrication release immediately.',
        },
      ],
      approvalTrail: [
        {
          stage: 'Requested',
          actor: 'Devon Patel',
          role: 'GC Senior Project Manager',
          timestamp: '2025-11-09T18:10:00Z',
          note: 'Bundled glazing quotes and mock-up lead-time schedule.',
        },
        {
          stage: 'Reviewed',
          actor: 'Hannah Brooks',
          role: 'Cost Controls Manager',
          timestamp: '2025-11-11T14:28:00Z',
          note: 'Verified unit rates and removed duplicate scaffolding charge.',
        },
        {
          stage: 'Approved',
          actor: 'Priya Nair',
          role: 'Owner Representative',
          timestamp: '2025-11-12T10:05:00Z',
          note: 'Executed under contingency directive CD-19.',
        },
      ],
    },
    preserved: {
      custodyPath: 'vault://chainetl/JOB-2404/triplets/CO-108/payload.json',
      storedSha256: '',
      integrityStatus: 'UNCHECKED',
      rawPayload: {
        schema: 'procore.change_order.v2',
        id: 'CO-108',
        sourceJobId: 'JOB-2404',
        project: 'Harbor Tower — Phase II',
        specSection: '08 44 13',
        status: 'Approved',
        costImpact: '+$264,800',
        scheduleImpact: '+14 days',
        fundingSource: 'Owner Contingency CD-19',
        approvedBy: 'Priya Nair',
        createdAt: '2025-11-12T10:05:00Z',
      },
    },
  },
  {
    id: 'RFI-051',
    sourceJobId: 'JOB-2404',
    source: 'Procore',
    recordType: 'RFI',
    title: 'Podium Deck Waterproofing Termination Detail',
    status: 'Approved',
    custodian: 'Elena Vance, PE',
    createdAt: '2025-11-21T09:10:00Z',
    selectedForExport: false,
    scheduleImpact: '0 days',
    parent: {
      projectName: 'Harbor Tower — Phase II',
      specSection: '07 14 16 — Cold Fluid-Applied Waterproofing',
      author: 'Tariq Al-Mansoor (Envelope Co.)',
      sourceRef: 'procore://proj-88412/rfis/51',
      drawingRevisions: [
        {
          sheetNumber: 'A-412',
          revision: 'Rev 2',
          fileName: 'A-412_podium_waterproofing_r2.pdf',
          uploadedAt: '2025-11-15T11:20:00Z',
        },
      ],
    },
    child: {
      summaryText:
        'Clarifies stainless steel reglet termination height where the fluid-applied podium membrane meets precast architectural panels along the west plaza entrance.',
      officialResponse:
        'Terminate membrane a minimum of 8 inches above finished paver datum with continuous silicone sealant bead and manufacturer-approved compression bar. Zero cost or schedule impact confirmed.',
      comments: [
        {
          author: 'Tariq Al-Mansoor',
          timestamp: '2025-11-21T13:04:00Z',
          body: 'Acknowledged. Installing mock-up corner strip prior to Friday flood test.',
        },
      ],
      approvalTrail: [
        {
          stage: 'Requested',
          actor: 'Tariq Al-Mansoor',
          role: 'Waterproofing Superintendent',
          timestamp: '2025-11-21T09:10:00Z',
        },
        {
          stage: 'Approved',
          actor: 'Elena Vance, PE',
          role: 'Lead Project Engineer',
          timestamp: '2025-11-22T15:30:00Z',
          note: 'Aligned with manufacturer warranty bulletin WB-2025-07.',
        },
      ],
    },
    preserved: {
      custodyPath: 'vault://chainetl/JOB-2404/triplets/RFI-051/payload.json',
      storedSha256: '',
      integrityStatus: 'UNCHECKED',
      rawPayload: {
        schema: 'procore.rfi.v2',
        id: 'RFI-051',
        sourceJobId: 'JOB-2404',
        project: 'Harbor Tower — Phase II',
        specSection: '07 14 16',
        status: 'Approved',
        scheduleImpact: '0 days',
        warrantyBulletin: 'WB-2025-07',
        referencedSheets: ['A-412 Rev 2'],
        createdAt: '2025-11-21T09:10:00Z',
      },
    },
  },
  {
    id: 'SUB-019',
    sourceJobId: 'JOB-2404',
    source: 'Procore',
    recordType: 'Submittal',
    title: 'Level 4–8 Structural Steel Mill Test Reports',
    status: 'Rejected',
    custodian: 'Jordan Ellis',
    createdAt: '2025-11-14T16:45:00Z',
    selectedForExport: false,
    scheduleImpact: '+5 days',
    parent: {
      projectName: 'Harbor Tower — Phase II',
      specSection: '05 12 00 — Structural Steel Framing',
      author: 'Marcus Delgado (Apex Steel)',
      sourceRef: 'procore://proj-88412/submittals/19',
      drawingRevisions: [
        {
          sheetNumber: 'S-102',
          revision: 'Rev 1',
          fileName: 'S-102_framing_plan_L4_L8_r1.pdf',
          uploadedAt: '2025-10-29T10:12:00Z',
        },
      ],
    },
    child: {
      summaryText:
        'Batch package covering ASTM A992 wide-flange girders and column splices scheduled for erection on Levels 4 through 8.',
      officialResponse:
        'Rejected — Revise and Resubmit. Certified mill test certificates are missing for Heat Lot #4418 (W24x104 transfer beams) and Charpy V-notch impact results were omitted for three plate thicknesses. Erection hold applies to affected bays until compliant MTRs are uploaded.',
      comments: [
        {
          author: 'Jordan Ellis',
          timestamp: '2025-11-15T10:22:00Z',
          body: 'Flagged missing Heat Lot #4418 docs during QA cross-check against delivery tickets.',
        },
        {
          author: 'Marcus Delgado',
          timestamp: '2025-11-15T14:05:00Z',
          body: 'Requested supplemental lab sheets from foundry; ETA is Tuesday morning.',
        },
      ],
      approvalTrail: [
        {
          stage: 'Requested',
          actor: 'Marcus Delgado',
          role: 'Steel Subcontractor PM',
          timestamp: '2025-11-14T16:45:00Z',
        },
        {
          stage: 'Reviewed',
          actor: 'Jordan Ellis',
          role: 'QA/QC Lead',
          timestamp: '2025-11-15T10:20:00Z',
          note: 'Two ASTM documentation deficiencies identified.',
        },
        {
          stage: 'Rejected',
          actor: 'Jordan Ellis',
          role: 'QA/QC Lead',
          timestamp: '2025-11-15T10:25:00Z',
          note: 'Resubmit complete Heat Lot #4418 certs before rigging.',
        },
      ],
    },
    preserved: {
      custodyPath: 'vault://chainetl/JOB-2404/triplets/SUB-019/payload.json',
      storedSha256: '',
      integrityStatus: 'UNCHECKED',
      rawPayload: {
        schema: 'procore.submittal.v2',
        id: 'SUB-019',
        sourceJobId: 'JOB-2404',
        project: 'Harbor Tower — Phase II',
        specSection: '05 12 00',
        status: 'Rejected',
        missingHeatLot: '4418',
        affectedMembers: 'W24x104',
        scheduleImpact: '+5 days',
        createdAt: '2025-11-14T16:45:00Z',
      },
    },
  },
  {
    id: 'SCH-004',
    sourceJobId: 'JOB-2398',
    source: 'Primavera',
    recordType: 'Schedule',
    title: 'Harbor Tower Master Baseline Rev 1 (.xer)',
    status: 'Approved',
    custodian: 'Carlos Mendoza',
    createdAt: '2025-09-02T08:00:00Z',
    selectedForExport: false,
    scheduleImpact: '0 days (Baseline)',
    parent: {
      projectName: 'Harbor Tower — Phase II',
      specSection: '01 32 16 — Construction Progress Schedule',
      author: 'Carlos Mendoza (Scheduler)',
      sourceRef: 'primavera://eps-harbor/proj-HT2/baselines/BL-01.xer',
      drawingRevisions: [
        {
          sheetNumber: 'G-002',
          revision: 'Rev 1',
          fileName: 'G-002_site_logistics_phasing_r1.pdf',
          uploadedAt: '2025-08-29T12:00:00Z',
        },
      ],
    },
    child: {
      summaryText:
        'Contract baseline P6 schedule containing 1,428 logic-linked activities, 64 milestones, and resource-loaded tower crane calendars. Substantial Completion baseline target locked to August 18, 2027 with zero negative float.',
      officialResponse:
        'Baseline accepted per Section 01 32 16. All subsequent monthly .xer updates and delay narratives must measure variance directly against BL-01.',
      comments: [
        {
          author: 'Carlos Mendoza',
          timestamp: '2025-09-02T08:15:00Z',
          body: 'Open-ended activity check passed (0 dangling leads/lags). DCMA 14-point score: 94%.',
        },
      ],
      approvalTrail: [
        {
          stage: 'Requested',
          actor: 'Carlos Mendoza',
          role: 'Lead CPM Scheduler',
          timestamp: '2025-09-02T08:00:00Z',
        },
        {
          stage: 'Approved',
          actor: 'Priya Nair',
          role: 'Owner Representative',
          timestamp: '2025-09-05T11:45:00Z',
          note: 'Locked as governing baseline BL-01.',
        },
      ],
    },
    preserved: {
      custodyPath: 'vault://chainetl/JOB-2398/triplets/SCH-004/payload.json',
      storedSha256: '',
      integrityStatus: 'UNCHECKED',
      rawPayload: {
        schema: 'primavera.p6.xer.summary.v1',
        id: 'SCH-004',
        sourceJobId: 'JOB-2398',
        project: 'Harbor Tower — Phase II',
        fileFormat: '.xer',
        activityCount: 1428,
        milestoneCount: 64,
        dataDate: '2025-09-01',
        substantialCompletion: '2027-08-18',
        criticalPathVarianceDays: 0,
        status: 'Approved',
      },
    },
  },
  {
    id: 'SCH-009',
    sourceJobId: 'JOB-2398',
    source: 'Primavera',
    recordType: 'Schedule',
    title: 'Monthly Update #04 — Critical Path Delay (.xer)',
    status: 'Open',
    custodian: 'Carlos Mendoza',
    createdAt: '2025-11-26T17:30:00Z',
    selectedForExport: true,
    costImpact: '+$92,000',
    scheduleImpact: '+21 critical days',
    parent: {
      projectName: 'Harbor Tower — Phase II',
      specSection: '01 32 16 — Construction Progress Schedule',
      author: 'Carlos Mendoza (Scheduler)',
      sourceRef: 'primavera://eps-harbor/proj-HT2/updates/UPD-04.xer',
      drawingRevisions: [
        {
          sheetNumber: 'A-310',
          revision: 'Rev 4',
          fileName: 'A-310_curtain_wall_elevations_r4.pdf',
          uploadedAt: '2025-11-08T13:30:00Z',
        },
        {
          sheetNumber: 'S-204',
          revision: 'Rev 2',
          fileName: 'S-204_anchor_bolts_r2.pdf',
          uploadedAt: '2025-11-16T09:15:00Z',
        },
      ],
    },
    child: {
      summaryText:
        'Progress update through data date Nov 25, 2025 projects Substantial Completion sliding 21 calendar days from BL-01 to September 8, 2027. Longest path runs through Pier C-4 hold (RFI-042), Level 4–8 transfer beams (SUB-019), and curtain wall fabrication re-tooling (CO-108).',
      officialResponse:
        'Under review for concurrent-delay allocation. Owner scheduler requested fragnet tie-in comparing CO-108 (+14 days) against subcontractor-attributed SUB-019 (+5 days) and pending RFI-042 hold (+3 days).',
      comments: [
        {
          author: 'Carlos Mendoza',
          timestamp: '2025-11-26T18:02:00Z',
          body: 'Extended general-conditions burn estimate of +$92,000 reflects projected 3-week slip if recovery plan is not adopted.',
        },
        {
          author: 'Hannah Brooks',
          timestamp: '2025-11-27T09:18:00Z',
          body: 'Do not merge into forecast reserve until concurrency memo is reviewed by counsel.',
        },
      ],
      approvalTrail: [
        {
          stage: 'Requested',
          actor: 'Carlos Mendoza',
          role: 'Lead CPM Scheduler',
          timestamp: '2025-11-26T17:30:00Z',
          note: 'Submitted UPD-04.xer with DCMA log and longest-path filter.',
        },
        {
          stage: 'Reviewed',
          actor: 'Devon Patel',
          role: 'GC Senior Project Manager',
          timestamp: '2025-11-27T10:05:00Z',
          note: 'Pending fragnet split between excusable and contractor delays.',
        },
      ],
    },
    preserved: {
      custodyPath: 'vault://chainetl/JOB-2398/triplets/SCH-009/payload.json',
      storedSha256: '',
      integrityStatus: 'UNCHECKED',
      rawPayload: {
        schema: 'primavera.p6.xer.summary.v1',
        id: 'SCH-009',
        sourceJobId: 'JOB-2398',
        project: 'Harbor Tower — Phase II',
        fileFormat: '.xer',
        activityCount: 1446,
        dataDate: '2025-11-25',
        baselineRef: 'BL-01',
        projectedCompletion: '2027-09-08',
        criticalPathVarianceDays: 21,
        costImpact: '+$92,000',
        linkedDrivers: ['RFI-042', 'CO-108', 'SUB-019'],
        status: 'Open',
      },
    },
  },
];
