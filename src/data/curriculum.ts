import { CourseId } from '../types/academy';

export interface CourseModule {
  id: string;
  number: string;
  title: string;
  duration: string;
  summary: string;
  objectives: string[];
  lessonSections: {
    heading: string;
    body: string;
    codeOrSpec?: string;
  }[];
  labTask: string;
  interactiveTool?: 'cctv-calculator' | 'dit-subnet';
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseDefinition {
  id: CourseId;
  code: string;
  title: string;
  shortTitle: string;
  durationLabel: string;
  formatLabel: string;
  feeLabel: string;
  certificationTitle: string;
  imagePath: string;
  imageAlt: string;
  overview: string;
  outcomes: string[];
  modules: CourseModule[];
  assessment: AssessmentQuestion[];
}

export const COURSES: Record<CourseId, CourseDefinition> = {
  'dit-diploma': {
    id: 'dit-diploma',
    code: 'DIT-101',
    title: 'Diploma in Information Technology (DIT)',
    shortTitle: 'DIT Diploma',
    durationLabel: '12 Months · 2 Semesters',
    formatLabel: 'Online Portal, On-Campus Lab & Hybrid',
    feeLabel: 'PKR 4,500 / month · Registration Included',
    certificationTitle: 'Certified Diploma in Information Technology (DIT)',
    imagePath: '/src/assets/images/course_dit_lab_1795790963263.jpg',
    imageAlt: 'Dual-monitor DIT programming and network switch workstation at Ali Khan Skills Academy',
    overview:
      'A comprehensive, job-ready information technology diploma covering hardware diagnostics, office productivity automation, SQL databases, IPv4 networking, modern web foundations, and Python scripting.',
    outcomes: [
      'Assemble, troubleshoot, and configure workstation hardware and operating systems',
      'Automate business reporting using advanced spreadsheet formulas and relational SQL databases',
      'Design and crimp structured LAN networks with verified IPv4 subnetting',
      'Build responsive web interfaces and write practical Python utility scripts',
    ],
    modules: [
      {
        id: 'dit-m1',
        number: '01',
        title: 'Computer Hardware, BIOS & Operating Systems',
        duration: '4 Weeks · 16 Lab Hours',
        summary:
          'Understand motherboard architecture, UEFI/BIOS boot order, storage partitioning (GPT vs MBR), and clean OS deployment.',
        objectives: [
          'Identify CPU sockets, DDR4/DDR5 memory channels, NVMe lanes, and PSU rails',
          'Configure UEFI Secure Boot, virtualization extensions, and clean Windows/Linux dual installs',
          'Diagnose POST beep codes, thermal throttling, and SMART disk health metrics',
        ],
        lessonSections: [
          {
            heading: 'Motherboard & Power Architecture',
            body: 'Modern ATX and Micro-ATX boards route high-speed PCIe lanes directly to the CPU while chipset lanes manage SATA, USB, and gigabit NIC controllers. Always verify 24-pin ATX and 8-pin EPS 12V seating before first POST.',
            codeOrSpec: 'Diagnostic Check: Verify +12V (11.4V–12.6V), +5V (4.75V–5.25V), and +3.3V tolerances before replacing system memory.',
          },
          {
            heading: 'GPT Partitioning & UEFI Boot Sequence',
            body: 'Use GPT (GUID Partition Table) with UEFI firmware for drives above 2TB and support for up to 128 primary partitions alongside an EFI System Partition (ESP).',
          },
        ],
        labTask:
          'Document a full workstation POST checklist, verify UEFI boot priority, and record NVMe SMART temperature under load.',
      },
      {
        id: 'dit-m2',
        number: '02',
        title: 'Office Automation, Spreadsheets & Business Reporting',
        duration: '5 Weeks · 20 Lab Hours',
        summary:
          'Master structured document formatting, multi-sheet financial ledgers, XLOOKUP/INDEX-MATCH, and pivot table summaries.',
        objectives: [
          'Build automated student attendance and fee ledgers with conditional rules',
          'Use INDEX/MATCH, SUMIFS, and data validation dropdowns without broken cell references',
          'Generate executive PDF reports from linked spreadsheet datasets',
        ],
        lessonSections: [
          {
            heading: 'Lookup & Aggregation Formulas',
            body: 'Avoid fragile nested IF chains in business ledgers. Pair structured tables with SUMIFS and INDEX/MATCH so columns can expand safely without breaking formulas.',
            codeOrSpec: '=SUMIFS(TuitionLedger[Amount], TuitionLedger[Course], "DIT", TuitionLedger[Status], "Paid")',
          },
          {
            heading: 'Document Styles & Mail Merge',
            body: 'Separate content from presentation using Heading 1–3 style hierarchies, automated tables of contents, and batch certificate/letter merges from clean CSV sources.',
          },
        ],
        labTask:
          'Create a dynamic fee register calculating paid balances, overdue alerts, and monthly totals across two course cohorts.',
      },
      {
        id: 'dit-m3',
        number: '03',
        title: 'Relational Databases & SQL Fundamentals',
        duration: '5 Weeks · 20 Lab Hours',
        summary:
          'Model normalized database tables with primary/foreign keys and write accurate SELECT, JOIN, and aggregate queries.',
        objectives: [
          'Normalize raw spreadsheets into 1NF, 2NF, and 3NF relational schemas',
          'Write parameterized INNER JOIN and GROUP BY queries for reporting',
          'Prevent duplicate records using UNIQUE constraints and indexed keys',
        ],
        lessonSections: [
          {
            heading: 'Schema Normalization & Foreign Keys',
            body: 'Store student profiles once in a students table and reference student_id inside enrollments so phone or address updates propagate automatically.',
            codeOrSpec: 'SELECT s.full_name, e.course_id, e.batch_timing\nFROM students s\nINNER JOIN enrollments e ON s.id = e.student_id\nWHERE e.status = \'active\';',
          },
          {
            heading: 'Aggregation & Filtering',
            body: 'Use WHERE to filter individual rows before grouping, and HAVING to filter aggregated totals after GROUP BY.',
          },
        ],
        labTask:
          'Write a normalized schema for an academy library and query overdue books sorted by student cohort.',
      },
      {
        id: 'dit-m4',
        number: '04',
        title: 'Networking Essentials, IPv4 Subnetting & Cabling',
        duration: '5 Weeks · 22 Lab Hours',
        summary:
          'Terminate T568B Cat6 cables, configure DHCP/DNS gateways, and calculate IPv4 CIDR subnet masks accurately.',
        objectives: [
          'Terminate Cat6 RJ45 connectors cleanly following the T568B pinout standard',
          'Calculate network address, broadcast address, and usable host counts for /24 to /30 subnets',
          'Troubleshoot connectivity layers using ping, traceroute, arp, and nslookup',
        ],
        lessonSections: [
          {
            heading: 'T568B Straight-Through Pinout Order',
            body: 'Keep pair twists intact to within 13mm of the RJ45 gold contacts to minimize crosstalk on gigabit links: 1-White/Orange, 2-Orange, 3-White/Green, 4-Blue, 5-White/Blue, 6-Green, 7-White/Brown, 8-Brown.',
            codeOrSpec: 'Usable Hosts Formula: 2^(32 - CIDR) - 2   |   Example /26 => 2^6 - 2 = 62 usable hosts',
          },
          {
            heading: 'Interactive Subnetting Workbench',
            body: 'Use the interactive CIDR subnet calculator below to test different prefix lengths (/24 through /30) and inspect how usable host capacity changes.',
          },
        ],
        labTask:
          'Design a 4-department office IPv4 plan using /26 subnets and verify zero overlapping host ranges.',
        interactiveTool: 'dit-subnet',
      },
      {
        id: 'dit-m5',
        number: '05',
        title: 'Web Foundations (HTML5, CSS3 & Responsive Design)',
        duration: '5 Weeks · 20 Lab Hours',
        summary:
          'Build accessible semantic web pages using Flexbox, CSS Grid, responsive breakpoints, and clean form validation.',
        objectives: [
          'Structure accessible pages with header, nav, main, section, and footer landmarks',
          'Lay out multi-column dashboards with CSS Grid and Flexbox without horizontal overflow',
          'Validate user form inputs with clear error feedback and keyboard navigation',
        ],
        lessonSections: [
          {
            heading: 'Semantic Structure & Accessibility',
            body: 'Every form input requires a paired <label>, clear contrast (>= 4.5:1), and visible focus outlines so keyboard and screen-reader users can navigate reliably.',
            codeOrSpec: '<div class="grid grid-cols-1 md:grid-cols-3 gap-6">\n  <!-- Responsive 3-column layout -->\n</div>',
          },
        ],
        labTask:
          'Build a responsive course landing card grid with accessible navigation links and a validated contact form.',
      },
      {
        id: 'dit-m6',
        number: '06',
        title: 'Python Scripting & IT Troubleshooting Lab',
        duration: '4 Weeks · 18 Lab Hours',
        summary:
          'Automate file backups, CSV parsing, and network port checks using clean Python 3 scripts.',
        objectives: [
          'Write readable Python functions using lists, dictionaries, and file I/O',
          'Parse CSV attendance logs and generate automated summary reports',
          'Handle runtime exceptions safely with try/except blocks',
        ],
        lessonSections: [
          {
            heading: 'Automating Daily Admin Tasks',
            body: 'Python’s standard library (csv, pathlib, datetime, socket) enables technicians to automate repetitive log checks and CSV normalization without external dependencies.',
            codeOrSpec: 'import csv\nwith open("attendance.csv", newline="") as f:\n    rows = list(csv.DictReader(f))\nprint(f"Total records processed: {len(rows)}")',
          },
        ],
        labTask:
          'Write a script that reads a CSV student roster and exports a filtered list of active attendees.',
      },
    ],
    assessment: [
      {
        id: 'dit-q1',
        question: 'Which partitioning scheme is required alongside UEFI firmware to support boot drives larger than 2 TB?',
        options: ['MBR (Master Boot Record)', 'GPT (GUID Partition Table)', 'FAT16 Extended', 'BIOS Legacy Table'],
        correctIndex: 1,
        explanation: 'GPT supports disks larger than 2 TB and pairs natively with modern UEFI firmware.',
      },
      {
        id: 'dit-q2',
        question: 'How many usable host IPv4 addresses are available in a /26 subnet?',
        options: ['30 usable hosts', '62 usable hosts', '126 usable hosts', '254 usable hosts'],
        correctIndex: 1,
        explanation: 'A /26 subnet leaves 6 host bits: 2^6 - 2 = 62 usable host addresses.',
      },
      {
        id: 'dit-q3',
        question: 'In a standard T568B Ethernet termination, which wire colors occupy pins 1 and 2?',
        options: ['White/Green & Green', 'White/Blue & Blue', 'White/Orange & Orange', 'White/Brown & Brown'],
        correctIndex: 2,
        explanation: 'T568B places White/Orange on Pin 1 and Orange on Pin 2.',
      },
      {
        id: 'dit-q4',
        question: 'Which SQL clause filters grouped aggregate results after GROUP BY has executed?',
        options: ['WHERE', 'ORDER BY', 'HAVING', 'DISTINCT'],
        correctIndex: 2,
        explanation: 'WHERE filters rows before grouping; HAVING filters grouped aggregate outputs.',
      },
      {
        id: 'dit-q5',
        question: 'Which Excel/spreadsheet function safely sums values matching multiple column conditions?',
        options: ['COUNT', 'SUMIFS', 'CONCAT', 'VLOOKUP'],
        correctIndex: 1,
        explanation: 'SUMIFS evaluates multiple criteria ranges simultaneously to sum matching records.',
      },
    ],
  },
  'cctv-technician': {
    id: 'cctv-technician',
    code: 'CCTV-204',
    title: 'CCTV & IP Surveillance Engineering',
    shortTitle: 'CCTV Engineering',
    durationLabel: '8 Weeks · Intensive Practical',
    formatLabel: 'Online Portal, On-Campus Lab & Hybrid',
    feeLabel: 'PKR 12,000 Complete Course · Toolkit Lab',
    certificationTitle: 'Certified CCTV & IP Surveillance Systems Technician',
    imagePath: '/src/assets/images/course_cctv_surveillance_1795790964288.jpg',
    imageAlt: 'Dome and bullet IP cameras wired to NVR and PoE switch on test bench',
    overview:
      'Hands-on installation, configuration, and maintenance training for Analog HD (TVI/CVI/AHD) and IP PoE surveillance networks, NVR storage engineering, remote viewing, and commercial site surveys.',
    outcomes: [
      'Select optimal dome, bullet, PTZ, and varifocal lenses for indoor/outdoor security zones',
      'Terminate RG59 BNC coaxial and Cat6 RJ45 PoE lines cleanly without signal loss',
      'Calculate NVR hard drive retention, H.265+ bitrates, and PoE switch power budgets',
      'Configure VLAN-isolated IP cameras, motion zones, and encrypted mobile remote access',
    ],
    modules: [
      {
        id: 'cctv-m1',
        number: '01',
        title: 'Surveillance Fundamentals: Analog HD vs IP Cameras',
        duration: '1 Week · 10 Lab Hours',
        summary:
          'Compare TVI/AHD coaxial systems against PoE IP cameras, sensor sizes, focal lengths, and WDR lighting specs.',
        objectives: [
          'Distinguish 2MP/4MP/8MP resolutions and focal lengths (2.8mm wide vs 6mm narrow)',
          'Evaluate True WDR vs Digital WDR for backlit entryways and gates',
          'Select IP67 weatherproof and IK10 vandal-resistant housings appropriately',
        ],
        lessonSections: [
          {
            heading: 'Lens Focal Length & Field of View',
            body: 'A 2.8mm fixed lens provides roughly 100°–110° horizontal coverage ideal for lobbies and rooms, while 6mm or 12mm lenses narrow the field of view to identify license plates or distant gates.',
            codeOrSpec: 'Entry Gate Spec: 4MP Bullet · 4mm–6mm Lens · 120dB True WDR · IP67 Weather Rating',
          },
          {
            heading: 'Analog HD vs IP Network Architecture',
            body: 'Analog HD cameras transmit uncompressed video over RG59 coaxial cable to a DVR, whereas IP cameras encode H.265/H.265+ video onboard and transmit packets over Cat6 Ethernet to an NVR.',
          },
        ],
        labTask:
          'Map camera placement and focal length selection for a 4-camera retail storefront floorplan.',
      },
      {
        id: 'cctv-m2',
        number: '02',
        title: 'Coaxial (RG59/BNC) & Cat6 (RJ45/T568B) Termination',
        duration: '1.5 Weeks · 14 Lab Hours',
        summary:
          'Master compression BNC connectors, DC power pigtails, video baluns, and weatherproof outdoor junction box wiring.',
        objectives: [
          'Strip and crimp compression BNC connectors onto RG59+2C Siamese cable cleanly',
          'Test Cat6 PoE continuity across all 8 pins using a cable certifier/tester',
          'Prevent ground loops and moisture ingress using IP66 junction boxes and drip loops',
        ],
        lessonSections: [
          {
            heading: 'Clean Termination Prevents 80% of Field Faults',
            body: 'A single stray copper braid touching the center pin on a BNC connector causes rolling lines or complete video loss. Always trim shielding cleanly and inspect with a continuity tester before mounting.',
            codeOrSpec: 'Max Cable Runs: Cat6 PoE = 100m (328 ft)  |  RG59 Copper Coax (HD-TVI) = up to 300m',
          },
        ],
        labTask:
          'Terminate two BNC patch leads and two Cat6 T568B drop cables and verify zero-fault continuity.',
      },
      {
        id: 'cctv-m3',
        number: '03',
        title: 'PoE Switches, Power Budgeting & Surge Protection',
        duration: '1.5 Weeks · 12 Lab Hours',
        summary:
          'Calculate IEEE 802.3af/at PoE wattage budgets, size 12V DC SMPS supplies, and add UPS/surge isolation.',
        objectives: [
          'Compute total PoE draw including IR night-vision peaks (802.3af 15.4W vs 802.3at 30W)',
          'Size centralized 12V DC power boxes accounting for voltage drop over long cable runs',
          'Protect outdoor camera lines with Ethernet surge arrestors and grounded racks',
        ],
        lessonSections: [
          {
            heading: 'PoE Power Budget Engineering',
            body: 'Never run a PoE switch at 100% rated capacity; cameras draw peak wattage when infrared LEDs switch on at night. Leave at least 20% headroom on your PoE switch and UPS.',
            codeOrSpec: 'Example: 8x 8W IR IP Cameras = 64W peak -> Minimum 90W–120W PoE Switch Budget',
          },
        ],
        labTask:
          'Design a power and UPS backup schedule for an 8-camera warehouse requiring 4 hours of outage runtime.',
      },
      {
        id: 'cctv-m4',
        number: '04',
        title: 'DVR/NVR Configuration, Storage & Retention Math',
        duration: '1.5 Weeks · 14 Lab Hours',
        summary:
          'Initialize surveillance-grade HDDs, tune H.265+ CBR/VBR bitrates, and size TB storage for 30-day retention.',
        objectives: [
          'Configure surveillance HDDs (continuous vs motion-triggered recording schedules)',
          'Calculate exact storage requirements using camera count, bitrate (kbps), and retention days',
          'Set up smart motion detection grids and privacy masking zones',
        ],
        lessonSections: [
          {
            heading: 'Storage Retention Formula',
            body: 'Surveillance drives operate 24/7 under continuous write loads. Always calculate required Terabytes before quoting hardware so clients receive accurate 30-day or 60-day recording retention.',
            codeOrSpec: 'Daily GB per Camera = (Bitrate_kbps × 86400) / (8 × 1024 × 1024)',
          },
          {
            heading: 'Interactive CCTV Storage & Bandwidth Calculator',
            body: 'Adjust camera count, resolution/codec bitrate, and target retention days below to compute exact NVR disk capacity and uplink bandwidth.',
          },
        ],
        labTask:
          'Calculate required HDD capacity for 12x 4MP H.265 cameras recording 24/7 for 30 days.',
        interactiveTool: 'cctv-calculator',
      },
      {
        id: 'cctv-m5',
        number: '05',
        title: 'Network Port Forwarding, VLANs & Mobile Remote Viewing',
        duration: '1.5 Weeks · 12 Lab Hours',
        summary:
          'Assign static camera IPs, isolate surveillance traffic onto dedicated VLANs, and bind secure mobile viewing apps.',
        objectives: [
          'Assign static IPv4 subnets for NVR and IP cameras avoiding DHCP conflicts',
          'Harden NVR passwords, disable unused UPnP/Telnet ports, and configure P2P/VPN remote view',
          'Monitor live multi-stream substreams smoothly on mobile 4G/Wi-Fi connections',
        ],
        lessonSections: [
          {
            heading: 'Substream vs Mainstream Bandwidth',
            body: 'Record locally at full Mainstream resolution (e.g., 4MP @ 20fps), while serving mobile apps over the lower-bitrate Substream (D1/720p) for instant multi-camera playback.',
          },
        ],
        labTask:
          'Configure an NVR static LAN IP, set strong admin/operator accounts, and verify substream mobile view.',
      },
      {
        id: 'cctv-m6',
        number: '06',
        title: 'Night Vision, Blind-Spot Site Survey & Troubleshooting',
        duration: '1 Week · 12 Lab Hours',
        summary:
          'Eliminate IR reflection glare, audit night blind spots, and diagnose common video, power, and HDD failures.',
        objectives: [
          'Diagnose IR reflection halos caused by soffits, glass windows, or spiderwebs',
          'Conduct professional pre-installation daytime and nighttime site surveys',
          'Resolve "No Video", "HDD Error", and intermittent camera dropout tickets methodically',
        ],
        lessonSections: [
          {
            heading: 'Eliminating IR Glare & Backlight Blindness',
            body: 'Never mount an IR dome camera behind glass—infrared light reflects directly back into the lens. Angle cameras clear of adjacent walls and enable WDR on sunlit entrances.',
          },
        ],
        labTask:
          'Complete a simulated 5-ticket field troubleshooting audit covering power drop, IR glare, and IP conflict.',
      },
    ],
    assessment: [
      {
        id: 'cctv-q1',
        question: 'What is the maximum standard Ethernet cable run distance for a PoE IP camera without a repeater?',
        options: ['50 meters', '100 meters', '250 meters', '500 meters'],
        correctIndex: 1,
        explanation: 'Standard Cat5e/Cat6 Ethernet PoE links are rated up to 100 meters (328 feet).',
      },
      {
        id: 'cctv-q2',
        question: 'Which camera feature balances bright outdoor sunlight and dark indoor shadows at a building entrance?',
        options: ['IR Cut Filter', 'True WDR (Wide Dynamic Range)', 'Digital Zoom', 'CBR Bitrate'],
        correctIndex: 1,
        explanation: 'True WDR combines dual exposures to keep both bright doorways and shadowed faces clear.',
      },
      {
        id: 'cctv-q3',
        question: 'Why should an IR dome camera NOT be aimed directly through a closed glass window at night?',
        options: [
          'Glass blocks PoE voltage',
          'Infrared LEDs reflect off the glass and blind the sensor',
          'H.265 encoding fails through glass',
          'Glass slows down frame rate',
        ],
        correctIndex: 1,
        explanation: 'IR LED light bounces off glass panes directly back into the lens, washing out the image.',
      },
      {
        id: 'cctv-q4',
        question: 'Which video compression standard reduces NVR storage usage compared to H.264 at similar quality?',
        options: ['MJPEG', 'H.265 / H.265+', 'BMP Raw', 'MPEG-2'],
        correctIndex: 1,
        explanation: 'H.265/HEVC and H.265+ significantly lower bitrate and disk consumption vs H.264.',
      },
      {
        id: 'cctv-q5',
        question: 'What is the minimum recommended headroom when sizing a PoE switch wattage budget?',
        options: ['0% headroom', 'At least 20% headroom', 'Only 2% headroom', 'Switches do not have wattage limits'],
        correctIndex: 1,
        explanation: 'Leaving at least 20% PoE budget headroom accommodates night-time IR LED peak draw safely.',
      },
    ],
  },
};

export const COURSE_LIST: CourseDefinition[] = [
  COURSES['dit-diploma'],
  COURSES['cctv-technician'],
];
