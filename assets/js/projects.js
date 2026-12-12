/* Project data, card grids, and the per-project case page (project.html?id=…). */
(function(){
'use strict';
const GH='https://github.com/karthikeyan-manimaran/';
const I='assets/img/', C=I+'capstone/', U=I+'ugv/', PJ=I+'projects/';

/* tiny schematic thumbnails for projects without photos */
const S=(body)=>`<svg viewBox="0 0 200 110" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const T='var(--c-cobalt)',A='var(--c-signal)',P='var(--c-ink)',G='var(--c-ink)';
const ART={
swarm:S(`<g stroke="${T}" stroke-width="1.4"><circle cx="100" cy="30" r="9" stroke="${A}"/><path d="M92 30h16M100 22v16" stroke="${A}"/>${[[40,70],[70,82],[100,74],[130,82],[160,70]].map(([x,y])=>`<rect x="${x-7}" y="${y-4}" width="14" height="8" rx="2"/><path d="M${x-12} ${y-6}h8M${x+4} ${y-6}h8" />`).join('')}</g><g stroke="${A}" stroke-dasharray="3 4" stroke-width="1" opacity=".6"><path d="M100 39L40 66M100 39L70 78M100 39v31M100 39L130 78M100 39L160 66"/></g>`),
terrain:S(`<g stroke="${T}" stroke-width="1"><path d="M10 80 Q40 50 70 70 T130 60 T190 78" stroke-width="1.6"/>${[...Array(11)].map((_,i)=>`<path d="M${20+i*16} 18v${30+((i*13)%14)}" opacity=".35"/>`).join('')}</g><g fill="${T}">${[...Array(24)].map((_,i)=>`<circle cx="${14+i*7.5}" cy="${62+Math.sin(i*.7)*10+(i%3)*5}" r="1.3"/>`).join('')}</g><rect x="88" y="14" width="24" height="9" rx="2" stroke="${A}" stroke-width="1.5"/>`),
rl:S(`<g stroke="${T}" stroke-width="1.5"><rect x="80" y="20" width="40" height="12" rx="3"/><path d="M80 24l-22-8M120 24l22-8"/></g><rect x="70" y="90" width="60" height="6" stroke="${A}" stroke-width="1.5"/><path d="M100 36q-40 10 0 50" stroke="${A}" stroke-dasharray="3 4" stroke-width="1.2"/><path d="M96 80l4 8 4-8" stroke="${A}" stroke-width="1.5"/>`),
dock:S(`<g stroke="${A}" stroke-width="1.5"><rect x="30" y="58" width="50" height="22" rx="3"/><circle cx="42" cy="84" r="7"/><circle cx="68" cy="84" r="7"/></g><g stroke="${T}" stroke-width="1.4"><rect x="140" y="44" width="30" height="36"/><rect x="148" y="52" width="6" height="6" fill="${T}"/><rect x="157" y="60" width="6" height="6" fill="${T}"/></g><path d="M84 68h50" stroke="${T}" stroke-dasharray="4 4"/>`),
rag:S(`<g stroke="${G}" stroke-width="1.4"><rect x="12" y="44" width="34" height="22" rx="3"/><rect x="82" y="14" width="40" height="18" rx="3"/><rect x="82" y="46" width="40" height="18" rx="3"/><rect x="82" y="78" width="40" height="18" rx="3"/><rect x="158" y="44" width="30" height="22" rx="3"/><path d="M46 55h20l16-32M66 55h16M66 55l16 32M122 23l20 32h16M122 55h36M122 87l20-32"/></g>`),
voice:S(`<g stroke="${P}" stroke-width="1.5">${[...Array(21)].map((_,i)=>`<path d="M${20+i*8} ${55-Math.abs(Math.sin(i*.8))*30}v${Math.abs(Math.sin(i*.8))*60}"/>`).join('')}</g>`),
care:S(`<g stroke="${G}" stroke-width="1.5"><path d="M100 86C50 56 60 24 100 42c40-18 50 14 0 44z"/><path d="M40 60h28l8-14 10 28 8-14h22" stroke="${T}"/></g>`),
learn:S(`<g stroke="${T}" stroke-width="1.5"><rect x="30" y="22" width="70" height="46" rx="3"/><path d="M42 36h46M42 46h30M42 56h38"/><rect x="112" y="34" width="58" height="46" rx="3" stroke="${A}"/><path d="M124 48h34M124 58h24" stroke="${A}"/></g>`),
vo:S(`<g stroke="${T}" stroke-width="1.6"><path d="M14 86C50 80 60 50 92 54s40-30 94-34"/></g><g stroke="${A}" stroke-width="1.3" stroke-dasharray="3 3"><rect x="58" y="28" width="30" height="20"/><rect x="110" y="58" width="34" height="22"/></g><g fill="${T}">${[...Array(14)].map((_,i)=>`<circle cx="${20+i*12}" cy="${84-Math.sin(i*.5)*22-i*3}" r="1.6"/>`).join('')}</g>`),
game:S(`<g stroke="${A}" stroke-width="1.4">${[0,1,2,3].map(r=>[0,1,2,3].map(c=>`<rect x="${52+c*24}" y="${10+r*24}" width="21" height="21" rx="3" ${((r*4+c)%5===0)?`fill="${A}" fill-opacity=".25"`:''}/>`).join('')).join('')}</g>`)
};

const P_ = [
/* ---------------- 01 CAPSTONE ---------------- */
{id:'capstone',title:'Adaptive Takeoff & Landing Multirotor UAV for Uneven Surfaces',short:'Quadrotor with every motor on its own 2-DOF pan-tilt mount — it tilts thrust to stay vertical on slopes.',
 sub:'Final-Year Capstone (BCSE497J), VIT Chennai, Guide: Dr. Sathian D',cat:['uav'],status:'hw',pill:'Capstone, Hardware',accent:'a',
 thumb:I+'og-cover.jpg',tags:['PX4','Pixhawk 6C Mini','Raspberry Pi 5','ROS 2 Jazzy','MAVROS','PCA9685','3D-printed'],
 lead:`A multirotor only takes off and lands reliably on <em>flat ground</em> — on a slope every fixed motor leans with the frame and the vehicle slides or tips. This capstone puts <em>each of the four motors on its own two-axis pan-tilt mount</em> (two MG995 servos per motor) and runs an outer tilt-compensation loop around PX4 so thrust stays near vertical while the frame sits on, or flies near, uneven terrain.`,
 links:[{l:'Read the 88-page report (PDF)',u:'assets/docs/Capstone_Report_Adaptive_Tilt_UAV.pdf',pri:1}],
 video:{src:'assets/video/adaptive_uav.mp4',poster:I+'adaptive_poster.jpg',cap:'Hand-tilt test — motors counter-rotate against the frame',label:'Play tilt demo'},
 metrics:[{v:'2.111',u:'kg',k:'all-up weight, measured'},{v:'8',k:'MG995 servos, 4 pan-tilt mounts'},{v:'90→6.7',u:'ms',k:'filter delay @ 50 Hz'},{v:'88',u:'pg',k:'report, 10-test plan'}],
 cards:[
  {t:'Mechanical design',items:['<b>Four independent 2-DOF pan-tilt mounts</b> — 3D-printed brackets, CAD-modelled before printing','Bench-verified servo range: collision near 30°/150°, <b>safe window 50°–130°</b>','Combined-tilt clamp of <b>40°</b> enforced in software; thrust budget calculated for 2.111 kg at each tilt angle']},
  {t:'Electronics & stack',am:1,items:['Pixhawk 6C Mini running <b>PX4</b> (attitude estimation, motor speed)','Raspberry Pi 5, Ubuntu 24.04, <b>ROS 2 Jazzy + MAVROS</b> over UART','PCA9685 16-ch PWM over I²C; dedicated 5–6 V servo supply; RC link kept independent']},
  {t:'Hybrid tilt controller',items:['<b>Leaves motor speed to PX4</b> — only vectors thrust','Source A: IMU-direct, P-only + gyro rate damping, Source B: Pixhawk-driven, with <b>0.30 s stale-data fallback</b>','EMA filter (α = 0.75), bias subtraction, 3° deadband, gain + clamp, mirrored servo map','<b>Altitude lockout</b> (2.0 m / 1.0 m hysteresis) and a GROUND → TAKEOFF → FLIGHT → LANDING state machine']},
  {t:'Engineering findings',am:1,items:['<b>Latency root-caused</b> to a 1,200 B/s MAVLink stream cap vs ~8,800 B/s needed, a 10-sample moving average and console logging — fixed all three','<b>Yaw drift isolated</b>: PX4 and the tilt loop were correcting the same axes (stable loop-off, drifting loop-on)','A takeoff crash was traced to spin-up vibration → angle & gyro deadbands and reduced takeoff damping']},
  {t:'Safety & verification',items:['Watchdog: stale IMU, stalled loop or 75° attitude trip → servos to neutral + request POSCTL','Staged bring-up: props off → hand-tilt → tethered → free flight','CSV flight logging with a combined plot of attitude, commanded tilt, relative altitude, control source and phase']},
  {t:'Current status',am:1,items:['Bench mechanism + low-latency controller: <b>working</b>','Indoor IMU-only hover: <b>stable</b>, no visible servo twitch','Final hybrid controller: <b>flown</b>; measured results being compiled','10-test plan with pass criteria and risk analysis written up in the report']}
 ],
 flow:{label:'Control architecture',boxes:[['Pixhawk 6C Mini','PX4, attitude'],['UART','MAVLink'],['Raspberry Pi 5','ROS 2 + MAVROS'],['Hybrid tilt ctrl','EMA, deadband, clamp'],['PCA9685','I²C → PWM'],['8 × MG995','4 pan-tilt motors',1]]},
 media:[
  {src:C+'bench.jpg',cap:'Hand-tilt test, props off (Fig 5.1)'},{src:C+'indoor.jpg',cap:'Indoor hover in netted arena (Fig 5.2)'},{src:C+'outdoor.jpg',cap:'Outdoor flight tests (Fig 5.3)'},{src:C+'concept.jpg',light:1,cap:'Concept: fixed vs pan-tilt motors on a slope'},
  {src:C+'arch.jpg',light:1,cap:'System architecture'},{src:C+'layout.jpg',light:1,cap:'Motor layout, spin & PCA9685 channels'},{src:C+'brackets.jpg',cap:'CAD — pan-tilt bracket'},{src:C+'servo.jpg',light:1,cap:'Bench-found servo limits'},
  {src:C+'hybrid.jpg',light:1,cap:'Final hybrid controller sources'},{src:C+'phases.jpg',light:1,cap:'Flight-phase state machine'},{src:C+'filter.jpg',light:1,cap:'EMA vs 10-sample average'},{src:C+'flightlog.jpg',light:1,cap:'Flight log of one run (Fig 5.5)'}
 ],
 note:['Stack','PX4, Pixhawk 6C Mini, Raspberry Pi 5, ROS 2 Jazzy, MAVROS, PCA9685, MG995, 3D-printed brackets, Python']},

/* ---------------- 02 UAV–UGV ---------------- */
{id:'uavugv',title:'Air–Ground Cooperative Path Planning for a UAV–UGV Team',short:'A drone scouts the terrain; a Jetson-powered UGV turns the point cloud into a safe path — all on embedded boards over a fault-tolerant link.',
 sub:'IEEE-format paper, VIT Chennai, Guide: Dr. Prem Shankar, with Akileshguhan A, Karthik J',cat:['air-ground','ugv','uav'],status:'hw',pill:'Air–Ground, Hardware',accent:'t',
 thumb:U+'cloud2.jpg',tags:['PX4 OFFBOARD','ROS 2 Jazzy','MAVROS','Jetson Xavier NX','RealSense D455','A*','PCA','Python'],
 lead:`Ground robots only see a few metres ahead, so steps, ditches and steep slopes are found late. Here a <em>UAV scouts the terrain and a UGV plans its own safe path from the scan</em>. The drone (Raspberry Pi + Pixhawk + RealSense D455) flies a PX4 OFFBOARD mission; the UGV's <em>Jetson Xavier NX</em> converts the cloud into a heightmap, extracts terrain features with PCA, gates every segment against a private capability model and runs A* — then both vehicles follow the plan.`,
 links:[],
 metrics:[{v:'0.71',u:'s',k:'avg live plan–fly–drive cycle'},{v:'16→0',k:'false rejections after plane-fit step height'},{v:'2.59',u:'MB/s',k:'Pi↔Jetson TCP, ~29× MAVROS serial'},{v:'<1',u:'ms',k:'UGV stop after drone abort (sim)'}],
 cards:[
  {t:'Planning pipeline (ugvnav)',items:['Point cloud → <b>heightmap</b> → graph of stations & lanes along the flight line','<b>PCA features</b>: slope only on planar patches (curvature ≤ 0.02) — step edges stopped reading as 34° inclines','<b>Step height</b> = spread of residuals around a 0.2 m plane fit','Graduated gating (accept / slow down / reject) → <b>A*</b> to the farthest reachable station']},
  {t:'Pi ↔ Jetson link',am:1,items:['Purpose-built Wi-Fi <b>TCP protocol</b>: 1 s heartbeats, 3 s loss timeout, SHA-256 integrity, acknowledgements, auto-reconnect','Atomic file writes — nothing ever appears half-saved','Measured <b>2.59 MB/s</b> (~29× the MAVROS serial link) and sent the ~0.72 MB heightmap instead of a ~41 MB raw cloud']},
  {t:'Verification (mock PX4 + dry-run UGV)',items:['Six scenarios: normal run, obstacle detour, stale paths ignored, planning failure, <b>drone abort stops UGV within 1 ms</b>, link loss','Synthetic D455 terrain: <b>0 false acceptances / 0 false rejections</b> in the normal configuration','Cycle times: 1.03 s (RPLiDAR pipeline on board), 3.58 s (D455 batch), 0.71 s (live loop)']},
  {t:'Hardware & status',am:1,items:['Drone: Raspberry Pi + Pixhawk (PX4), UGV: Jetson Xavier NX + MPU6050 heading + L298N driver','<b>First outdoor run</b> of both vehicles completed on the boards','Future work: RealSense capture, shared localisation, full field trials']}
 ],
 flow:{label:'Plan, fly, drive loop',boxes:[['Drone scans','D455 → .ply'],['TCP + SHA-256','Pi → Jetson'],['ugvnav','heightmap, PCA, A*'],['Path + ack','Jetson → Pi'],['PX4 OFFBOARD','drone flies path'],['UGV follows','IMU-guided',1]]},
 media:[
  {src:U+'arch.jpg',light:1,cap:'Two-computer system architecture'},{src:U+'pipeline.jpg',light:1,cap:'ugvnav planning pipeline'},{src:U+'sequence.jpg',light:1,cap:'Message sequence incl. abort paths'},{src:U+'drone.jpg',cap:'Drone build — Pi, Pixhawk, D455'},
  {src:U+'ugv.jpg',cap:'Jetson-powered UGV'},{src:U+'flight.jpg',cap:'First outdoor run — drone over the UGV'},{src:U+'cloud1.jpg',cap:'Terrain point cloud'},{src:U+'cloud3.jpg',cap:'Terrain with traversability'},
  {src:U+'path.jpg',cap:'A* path through the heightmap'},{src:U+'timing.jpg',light:1,cap:'Planning-cycle timings'},{src:U+'falserej.jpg',light:1,cap:'False rejections 16 → 0'},{src:U+'throughput.jpg',light:1,cap:'TCP vs MAVROS throughput'}
 ],
 note:['Stack','PX4 OFFBOARD, ROS 2 Jazzy, MAVROS, Raspberry Pi, Jetson Xavier NX (JetPack 5), RealSense D455, MPU6050, Python — documented in an IEEE-format paper']},

/* ---------------- 03 AERIAL TERRAIN MAPPER ---------------- */
{id:'terrain',title:'Aerial Terrain Mapper — Drone LiDAR & Orthomosaic Pipeline',short:'PX4 SITL + ROS 2 + Gazebo pipeline: waypoint survey grids, a 64-beam 3D LiDAR, and gap-free terrain reconstruction — now flying on a drone.',
 sub:'Robotics & Drone Technology Intern, IIT Tirupati, Jun – Dec 2026',cat:['uav','perception'],status:'wip',pill:'Internship, In progress',accent:'t',thumb:PJ+'terrain_ortho.jpg',tags:['PX4 SITL','ROS 2','Gazebo','MAVROS','LiDAR','RViz2','Python'],
 lead:`Built during my internship at <em>IIT Tirupati</em>: a simulated drone surveys terrain with a <em>downward camera and a custom 1080×64-beam 3D LiDAR</em> (adapted from a stock single-beam sensor), stitches the captures into a 2D orthomosaic and a merged 3D terrain map, then takes the same flow onto hardware.`,
 links:[{l:'GitHub repository',u:GH+'Aerial-Terrain-Mapper',pri:1}],
 metrics:[{v:'121',k:'captures → one orthomosaic'},{v:'64',k:'beam simulated 3D LiDAR'},{v:'11×11',k:'waypoint survey grid'}],
 cards:[
  {t:'Mission & mapping',items:['<b>Waypoint state machine</b>: fly the grid, stabilise at each point, capture timestamped LiDAR scans','<b>Pose-based tile placement</b> (coordinate-encoded filenames) replaced feature matching, which failed under drift-induced overlap','<b>Overlap-aware median-per-cell</b> point-cloud stitching removed blurry double layers']},
  {t:'Engineering fixes',am:1,items:['Matched <b>BEST_EFFORT QoS</b> between MAVROS and sensor subscriptions — stopped silently dropped data','Fixed an <b>inverted sensor-to-world axis</b>, verified against a single-peak mountain world','Pinned <code>numpy&lt;2</code> to avoid a cv_bridge break; tracked down memory growth in long runs']},
  {t:'Simulation to hardware',items:['<b>Autonomous point-to-point waypoint flight now works on the drone</b>; capture + stitching integration is the next release','Reconstructed clouds verified at the ground station; <b>feature-extraction pathfinding</b> finds traversable paths for UGV deployment','Started bring-up of a new UAV: Jetson Orin Nano + Pixhawk 6X on an EFT airframe']}
 ],
 flow:{label:'Pipeline',boxes:[['Survey grid','11×11 waypoints'],['PX4 SITL','Gazebo worlds'],['LiDAR + camera','timestamped'],['World transform','sensor → map'],['Stitch','median-per-cell'],['3D map + mosaic','RViz2',1]]},
 media:[
  {src:PJ+'terrain_ortho.jpg',cap:'Orthomosaic stitched from the 121 camera captures'},
  {src:PJ+'terrain_captures.jpg',cap:'The 11×11 capture grid — one frame per waypoint'},
  {src:PJ+'terrain_lidar.jpg',cap:'Merged LiDAR terrain cloud (vertical scale ×7)'}],
 note:['Status','Simulation complete and published; hardware capture + stitching integration in progress. Images are outputs of the pipeline from my own runs.']},

/* ---------------- 04 DUALLINK GCS ---------------- */
{id:'duallink',title:'DualLink GCS — Dual-Link Ground Control Station',short:'Browser + Android ground control station that talks MAVLink over Wi-Fi and the RC radio at once, and fails over between them automatically.',
 sub:'Pixhawk 6X (PX4 1.17), Jetson Orin Nano, Skydroid H12, Nov 2026',cat:['uav','software'],status:'hw',pill:'Hardware-tested',accent:'t',thumb:PJ+'duallink_fly.jpg',thumbPos:'object-top',
 tags:['MAVLink','PX4','JavaScript','Python','WebSocket','Android','Jetson Orin Nano','Skydroid H12'],
 lead:`A complete ground control station in the style of QGroundControl / Mission Planner that runs <em>in any browser or as an Android app</em> and speaks MAVLink directly. It uses <em>two links to the same drone at once</em> — the companion computer's Wi-Fi and the RC handset's own telemetry radio — tracks the health and round trip of each, and <em>switches between them automatically</em>. No cloud, no internet in the field, nothing to configure by IP address.`,
 links:[{l:'GitHub repository',u:GH+'DualLink-GCS',pri:1},{l:'Android app (APK)',u:GH+'DualLink-GCS/releases/latest/download/DualLink-GCS.apk'}],
 metrics:[{v:'4',u:'ms',k:'Wi-Fi round trip, median'},{v:'26–29',u:'ms',k:'radio round trip @ 2 Mbaud'},{v:'4',u:'s',k:'1,143 parameters over radio'},{v:'76',k:'automated tests'}],
 cards:[
  {t:'How the dual link works',items:['<b>One Python bridge</b> per link end relays raw MAVLink ↔ WebSocket: on the Jetson Orin Nano (Wi-Fi) and in Termux on the Skydroid H12 handset (radio, <code>/dev/ttyHS0</code> @ 4 Mbaud)','Per-link health from heartbeats, sequence-gap loss and a <b>TIMESYNC round trip</b> through the autopilot','<b>Primary = healthiest link with the best priority</b>, unless its round trip stays above 150 ms; failover is immediate, switching back waits 3 s (no flapping)','<b>Zero configuration:</b> bridges and GCS find each other by UDP broadcast — no IP address typed anywhere']},
  {t:'Ground control features',am:1,items:['<b>Fly:</b> live satellite map, PFD, slide-to-confirm arm / takeoff / RTL / tap-to-go, emergency kill behind typed confirmation','<b>Plan:</b> mission editor for any MAV_CMD, survey tool with GSD and overlaps, geofence and rally points, QGC <code>.plan</code> / Mission Planner import-export','<b>Setup &amp; Params:</b> calibrations, live radio at 20 Hz, motor test; 1,100+ PX4 parameters with QGC-identical option lists read from the autopilot\'s own metadata over MAVLink FTP','<b>Analyze:</b> MAVLink inspector, plotter, nsh console, onboard log download, .tlog recording']},
  {t:'Engineering',items:['<b>MAVLink codec in JavaScript</b>, generated from the official XML and cross-checked against pymavlink on 276 messages','No build step; every script verified to parse as ES2018 so it runs in the H12\'s <b>Chrome 66</b> WebView','<b>Android app</b> (Java WebView): starts the handset radio bridge, turns Wi-Fi power saving off (it adds 100–600 ms per packet)','Map tiles cached through the bridge for <b>offline use</b> in the field']},
  {t:'Verified so far',am:1,items:['<b>Hardware:</b> Pixhawk 6X + Jetson Orin Nano + Skydroid H12 — both links live in the app with automatic switching, full parameter download and writes, autostart after reboot','<b>PX4 SITL in headless Chrome:</b> Wi-Fi bridge killed in flight → failover to radio → RTL and landing over radio → switch back','Not yet: a full outdoor flight on the reference build, and ArduPilot hardware (plugin follows its documented behaviour)']}
 ],
 flow:{label:'Two links, one vehicle',boxes:[['Pixhawk 6X','PX4 1.17'],['Wi-Fi + 2.4 GHz RF','two MAVLink paths'],['Link bridges','serial ↔ WebSocket'],['Link manager','health, RTT, failover'],['MAVLink codec','JavaScript'],['DualLink GCS','browser / Android',1]]},
 media:[
  {src:PJ+'duallink_fly.jpg',cap:'Fly view: radio and Wi-Fi links both live (toolbar), map, PFD and telemetry'},
  {src:PJ+'duallink_links.jpg',cap:'Settings → Links: both bridges found automatically, Wi-Fi primary'},
  {src:PJ+'duallink_failover.jpg',cap:'Wi-Fi bridge stopped: the radio link takes over as primary'},
  {src:PJ+'duallink_params.jpg',cap:'Params: 956 parameters loaded in 1.0 s with descriptions from the vehicle'}],
 note:['Stack','JavaScript (no build), Python bridge (websockets, pyserial), Java Android WebView, MAVLink, PX4, Leaflet, pytest + Playwright. Screenshots are from my own run of the repo\'s two-link PX4 SITL demo.']},

/* ---------------- 04 SWARM ---------------- */
{id:'swarm',title:'Autonomous Swarm Rescue — Multi-Drone Search & Rescue',short:'A commander drone coordinates five X500 drones to split a search area and re-assign work when a drone fails.',
 sub:'PX4, Gazebo, ROS 2 Humble, Micro XRCE-DDS',cat:['uav'],status:'wip',pill:'In development',accent:'a',thumb:I+'bg/p_swarm.webp',tags:['PX4 SITL','Gazebo','ROS 2 Humble','XRCE-DDS','px4_msgs','Python'],
 lead:`A simulated disaster-response swarm: an <em>Omnicopter commander</em> manages the mission while <em>five Holybro X500 drones</em> cover the search area, detect potential victims and <em>redistribute tasks</em> if a vehicle fails or loses comms.`,
 links:[{l:'GitHub repository',u:GH+'Autonomous-Swarm-Rescue',pri:1}],
 cards:[
  {t:'Architecture',items:['Six PX4 SITL instances in namespaces <code>/px4_1…/px4_5</code> + <code>/commander</code>','<b>Micro XRCE-DDS Agent</b> bridges every vehicle into ROS 2','A <code>swarm_commander</code> node handles arming, OFFBOARD mode, mission state and reassignment']},
  {t:'Mission state machine',am:1,items:['INITIALIZE → PRE_OFFBOARD → OFFBOARD → ARM → TAKEOFF → SEARCH','FAILURE / REDISTRIBUTE when a drone drops out → RETURN','One-script launch (<code>swarm_sim.py</code>); QGroundControl monitoring on ports 14550–14555']}
 ],
 note:['Status','Active development — currently focused on reliable multi-vehicle arming and stable DDS communication. Multi-UAV command-and-control is the thread connecting this to the UAV–UGV work.']},

/* ---------------- 05 SLAM ---------------- */
{id:'slam',title:'RealSense-RTAB SLAM — GPS-Denied 3D Mapping',short:'Onboard visual-inertial SLAM on a Jetson Nano: RealSense D435i + RTAB-Map + MAVROS for UAVs.',
 sub:'Onboard Visual-Inertial SLAM on NVIDIA Jetson Nano',cat:['perception','uav'],status:'hw',pill:'Hardware',accent:'t',thumb:I+'slam/slam_3dmap.jpg',tags:['ROS 2','RTAB-Map','MAVROS','Jetson Nano','RealSense D435i','C++'],
 lead:`Onboard <em>visual-inertial SLAM</em> with an Intel RealSense D435i and IMU fused through RTAB-Map, building dense 3D point-cloud maps onboard with no GPS — with MAVROS so it runs alongside a PX4 or ArduPilot flight controller.`,
 links:[{l:'GitHub repository',u:GH+'RealSense-RTAB-SLAM',pri:1}],
 video:{src:'assets/video/slam_demo.webm',poster:I+'slam/slam_terminal.jpg',cap:'RTAB-Map ROS 2 running live on Jetson Nano',label:'Play SLAM demo'},
 metrics:[{v:'~6',k:'FPS loop-closure on Jetson Nano'},{v:'<5',u:'cm',k:'drift over 20 m indoor traverse'},{v:'322+',k:'map nodes in demo session'}],
 cards:[
  {t:'What you’re seeing',items:['Jetson Nano terminal streaming live <b>rgbd_odometry</b> quality metrics via ROS 2','RTAB-Map GUI: loop-closure panel + incrementally built 3D cloud','“Throttled due to over-current” — the full stack pushing edge hardware to its limit']},
  {t:'What I validated',am:1,items:['Camera mounting, driver bring-up, loop-closure tuning','MAVLink telemetry integration via MAVROS','Pipeline transferable straight to UAV platforms']}
 ],
 media:[{src:I+'slam/slam_terminal.jpg',cap:'Jetson Nano terminal — RGBD odometry live'},{src:I+'slam/slam_3dmap.jpg',cap:'3D cloud + loop closure (node 319)'},{src:I+'slam/slam_3dmap2.jpg',cap:'Full map with odometry track (node 322)'}],
 note:['Stack','RealSense D435i → ROS 2 Humble → rtabmap_ros → RTAB-Map → PX4 via MAVROS, NVIDIA Jetson Nano 4 GB, Ubuntu 20.04 ARM']},

/* ---------------- 06 UAV HW ---------------- */
{id:'uavhw',title:'Autonomous UAV — Physical Hardware Flight Demo',short:'Holybro X650 hovering and approaching the RHINO UGV in the VIT indoor arena, on hardware rather than in simulation.',
 sub:'Holybro X650 + RHINO UGV, Indoor Flight Testing, VIT Chennai',cat:['uav','air-ground'],status:'hw',pill:'Hardware',accent:'a',thumb:I+'uav/drone_flight.jpg',tags:['PX4','MAVROS','ROS 2','Holybro X650','RHINO UGV','Jetson'],
 lead:`Live indoor flight of a <em>Holybro X650 quadrotor</em> with the RHINO UGV as an autonomous docking target, integrating the same <em>PX4 + MAVROS + ROS 2</em> interface used in simulation.`,
 links:[],
 video:{src:'assets/video/demo2.mp4',poster:I+'uav/drone_poster.jpg',cap:'Drone + RHINO UGV, VIT drone test arena',label:'Play flight demo'},
 cards:[
  {t:'Platform',items:['Frame: <b>Holybro X650</b> quadrotor, Controller: <b>PX4</b>','Companion compute: NVIDIA Jetson, Perception: RealSense D435i','Comms: MAVROS over ROS 2, Ground robot: RHINO UGV']},
  {t:'Context',am:1,items:['Netted indoor arena — safety-compliant UAV test environment','RHINO acts as a moving landing pad for RL docking experiments','Policies trained in Gazebo, same ROS 2 interface on hardware']}
 ],
 media:[{src:I+'uav/drone_ground.jpg',cap:'RHINO UGV — ground target'},{src:I+'uav/drone_flight.jpg',cap:'Drone hovering over RHINO'},{src:I+'uav/drone_rear.jpg',cap:'Drone rear — compute stack'}]},

/* ---------------- 07 RL DOCKING ---------------- */
{id:'rl',title:'RL Drone Docking — Precision Landing with Deep RL',short:'SAC vs DDPG on a PX4 Iris quadrotor in a Dockerized PX4–ROS 2–Gazebo stack, with an IR-Lock baseline.',
 sub:'SAC vs DDPG, PX4 SITL, Dockerized Training Pipeline',cat:['uav','ai'],status:'sim',pill:'Simulation',accent:'t',thumb:PJ+'rl_gazebo.jpg',tags:['Python','PX4','SAC','DDPG','Gazebo','ROS 2','Docker'],
 lead:`A <em>fully containerized PX4–ROS 2–Gazebo stack</em> that trains a PX4 Iris quadrotor to land on a pad with deep reinforcement learning — reproducible with a single compose command.`,
 links:[{l:'GitHub repository',u:GH+'RL-Drone-Docking-Precision-Landing-with-Deep-Reinforcement-Learning',pri:1}],
 cards:[
  {t:'Training & reward shaping',items:['<b>SAC vs DDPG</b> benchmarked on identical reward structures','Shaped rewards: proximity, velocity damping, alignment error, crash penalty','Classical <b>IR-Lock baseline controller</b> as a non-learning reference']},
  {t:'Reproducibility',am:1,items:['Isolated containers for PX4 SITL, ROS 2 bridge and the RL agent (PyTorch)','Multi-process simulation orchestrated with tmux','Fixed beacon-reset and out-of-bounds bugs so episodes run cleanly end to end']}
 ],
 flow:{label:'Docker stack',boxes:[['PX4 SITL','container 1'],['Gazebo','physics'],['ROS 2 bridge','container 2'],['MAVROS','MAVLink ↔ ROS'],['RL agent','PyTorch'],['SAC / DDPG','policy',1]]},
 media:[{src:PJ+'rl_gazebo_full.jpg',cap:'Gazebo render of a PX4 x500 above a landing pad with an ArUco marker — recreation of the docking scene (training stack: Gazebo Classic + Iris)'}],
 note:['Stack','Python, PyTorch, PX4 SITL, ROS 2, Gazebo, Docker Compose, SAC, DDPG']},

/* ---------------- 08 AUTODOCK ---------------- */
{id:'autodock',title:'Autonomous Docking — Fiducial State-Machine Docking',short:'ROS Noetic docking for differential-drive robots using fiducial markers, layered on top of move_base.',
 sub:'ROS Noetic, Differential-Drive UGV, Fiducial Markers, Sim + Hardware',cat:['ugv'],status:'hw',pill:'Sim + hardware',accent:'t',art:'dock',tags:['ROS Noetic','State Machine','Fiducials','move_base','Gazebo','Python','C++'],
 lead:`Reliable <em>state-machine docking</em> that sits on top of the ROS navigation stack — camera + fiducial markers for the final alignment, validated in Gazebo and on hardware. The same marker-guided terminal alignment underpins the UAV→UGV docking work.`,
 links:[{l:'GitHub repository',u:GH+'autonomous-docking',pri:1}],
 cards:[
  {t:'Robustness',items:['<b>obstacle_observer</b> pauses docking in critical states until the path clears','Pause / cancel hooks for safe testing','Unique fiducial IDs prevent dock confusion']},
  {t:'Validation',am:1,items:['MockRobot + MockCharger simulation','Randomised smoke test (<code>dock_sim_test.py -c 10</code>)','TurtleBot3 front-dock and full nav-stack demos, Ubuntu 20.04 / Noetic']}
 ],
 flow:{label:'Docking state machine',boxes:[['Goal action','AutoDocking'],['Fiducial detect','marker pose'],['PREDOCK','approach pose'],['STEER_DOCK','servo to marker'],['PARALLEL_CORRECTION','align heading'],['DOCKED','Trigger → charger',1]]}},

/* ---------------- 09 MINE ---------------- */
{id:'mine',title:'Autonomous / Manual Mine Mapping Robot',short:'Manual teleop + SLAM, assisted avoidance and frontier-based autonomous exploration in a custom underground mine world.',
 sub:'ROS 2 Humble, TurtleBot3, Gazebo, slam_toolbox, Nav2',cat:['ugv','perception'],status:'sim',pill:'Simulation',accent:'t',thumb:I+'mine/mine_slam_rviz1.jpeg',tags:['ROS 2','Gazebo','slam_toolbox','Nav2','Python'],
 lead:`A TurtleBot3 explores a custom <em>room-and-pillar mine world</em> in Gazebo, supporting <em>manual driving, assisted obstacle avoidance and fully autonomous exploration</em> — each launched with a single command.`,
 links:[{l:'GitHub repository',u:GH+'Autonomous-or-Manual-mine-mapping-robot',pri:1}],
 video:{src:'assets/video/mine_demo.mp4',poster:I+'mine_poster.jpg',cap:'Autonomous exploration in the mine world (simulation)',label:'Play exploration demo',sim:1},
 cards:[
  {t:'Modes',items:['<b>Manual teleop + SLAM</b> — drive with keys while the map builds','<b>Assisted</b> — safety filter blocks forward motion near walls','<b>Autonomous</b> — spin to seed the map, then frontier exploration until none remain']},
  {t:'Frontier explorer',am:1,items:['Clusters free cells bordering unknown space','Targets the <b>farthest valid frontier cell</b> instead of the centroid (which can land on the robot)','Goals sent to Nav2 <code>NavigateToPose</code> with <code>allow_unknown</code>; map auto-saved at the end']}
 ],
 media:[{src:I+'mine/mine_map.png',cap:'Generated map'},{src:I+'mine/mine_slam_rviz1.jpeg',cap:'RViz during exploration'},{src:I+'mine/mine_slam_rviz2.jpeg',cap:'SLAM state + map overlay'},{src:I+'mine/mine_demo.gif',cap:'Exploration animation'}]},

/* ---------------- 10 MONO VO ---------------- */
{id:'monovo',title:'Monocular Visual Odometry with Dynamic Object Masking',short:'YOLO + Mask R-CNN remove moving objects before SuperPoint/SuperGlue pose estimation — fallback odometry for GPS-denied UAVs.',
 sub:'Fallback Odometry for GPS-Denied UAVs, KITTI Evaluated',cat:['perception','ai'],status:'sim',pill:'KITTI evaluated',accent:'a',thumb:PJ+'vo_masking_tile.jpg',tags:['Python','PyTorch','SuperGlue','YOLO','Mask R-CNN','KITTI'],
 lead:`A three-stage pipeline that <em>zeroes out dynamic pixels</em> (people, cars, bikes) before feature extraction, then recovers 6-DoF pose from <em>SuperPoint + SuperGlue</em> matches — evaluated on dynamic KITTI sequences against ORB-SLAM2.`,
 links:[{l:'GitHub repository',u:GH+'Monocular-Visual-Odometry-with-Dynamic-Object-Masking',pri:1}],
 cards:[
  {t:'Stages',items:['<b>1 Masking</b> — YOLO detects dynamic classes, Mask R-CNN gives pixel masks','<b>2 Matching</b> — SuperPoint keypoints + SuperGlue GNN matching, RANSAC verification','<b>3 Pose</b> — essential-matrix decomposition, scale approximation, accumulated trajectory']},
  {t:'Evaluation & use',am:1,items:['KITTI dynamic sequences 05, 09, 10','Masked pipeline keeps a coherent trajectory where ORB-SLAM2 jumps','Designed as secondary odometry when GPS and stereo depth fail on a UAV']}
 ],
 flow:{label:'Pipeline',boxes:[['Frame','monocular'],['YOLO','detect'],['Mask R-CNN','segment'],['Masked frame','static only',1],['SuperPoint + SuperGlue','match'],['6-DoF pose','trajectory']]},
 media:[
  {src:PJ+'vo_masking.jpg',cap:'Dynamic masking: original frame vs frame with movers removed'},
  {src:PJ+'vo_trajectory.jpg',light:1,cap:'LoFTR trajectory vs ground truth — ATE 0.050 m (GT depth), 0.080 m (ZoeDepth)'},
  {src:PJ+'vo_3d.jpg',light:1,cap:'Trajectory from original vs masked video (3D)'}],
 note:['Images','All three images are outputs saved in the repo notebooks (experiments/).']},

/* ---------------- 11 CODE OPTIMIZER ---------------- */
{id:'codeopt',title:'Code Optimizer AI — Makeathon Winner',short:'AST-powered multi-language code optimizer with live suggestions. 1st place among 40+ teams, led to an L&T internship offer.',
 sub:'1st Place, L&T × Innova Makeathon',cat:['software','ai'],status:'',pill:'🏆 1st place',accent:'a',thumb:PJ+'codeopt_ui.jpg',tags:['React','Vite','Node.js','AST Parsing','WebSockets'],
 lead:`A web platform that parses code into an <em>AST</em> to detect inefficiencies, anti-patterns and bugs across JavaScript, TypeScript, Python, Java and C++, streaming suggestions over WebSockets and showing a side-by-side original vs optimized diff. It <em>won 1st place among 40+ teams</em> and earned a full internship offer from Larsen & Toubro.`,
 links:[{l:'GitHub repository',u:GH+'code-optimizer-AI',pri:1}],
 cards:[
  {t:'Features',items:['Live suggestions as you type','Time/space complexity analysis; multiple options with trade-offs','Estimated execution-time and memory impact; export + version compare']},
  {t:'Architecture',am:1,items:['React + Vite frontend, Node.js backend','AST parsing for deep code understanding','WebSockets for instant feedback; customisable rules']}
 ],
media:[{src:PJ+'codeopt_ui.jpg',cap:'The Refyne AI / Code Optimizer interface from a local run: editor and optimized-output panels'}]},

/* ---------------- 12 EVA ---------------- */
{id:'eva',title:'EVA — Empathetic Voice Assistant for Elderly Healthcare',short:'Offline-first voice companion: Whisper ASR, patient memory from documents, medical LLM, calm TTS.',
 sub:'Whisper ASR, Medical LLM, Offline TTS, Dec 2025',cat:['ai'],status:'',pill:'AI, Healthcare',accent:'p',thumb:PJ+'eva_output.jpg',tags:['Whisper','Medical LLM','FAISS','PyAudio','pyttsx3','Python'],
 lead:`A voice-first assistant that turns <em>speech and medical documents</em> (PDF/DOCX/TXT) into a persistent patient record and responds slowly and calmly. <em>Advisory only</em> — it never diagnoses and escalates high-risk vitals to a doctor or caregiver.`,
 links:[{l:'GitHub repository',u:GH+'EVA-Empathetic-Voice-Assistant-for-Elderly-Healthcare',pri:1}],
 cards:[{t:'Design',items:['<b>Offline-first</b> — Whisper + TTS run locally','Modular pipeline: asr, memory, ingest, llm, tts','Persistent JSON memory: vitals, conditions, medications, query log']},{t:'Safety',am:1,items:['No diagnoses; safety over conversational continuity','High-risk vitals → advise doctor / caregiver / emergency services']}],
 media:[{src:PJ+'eva_output.jpg',cap:'Notebook output: DOCX record parsed to JSON, then a voice reply (patient name redacted)'}],
 flow:{label:'Voice pipeline',boxes:[['Mic','PyAudio'],['Whisper STT','offline'],['Memory','JSON'],['Medical LLM','contextual'],['TTS','slow & calm'],['Voice reply','',1]]}},

/* ---------------- 13 IPL RAG ---------------- */
{id:'ipl',title:'IPL Agentic RAG System',short:'Hand-built ReAct agent with FAISS search, Pandas analytics and live web search — no agent framework.',
 sub:'Multi-tool ReAct Agent, FAISS, CSV Analytics, Tavily',cat:['ai'],status:'',pill:'AI, Agents',accent:'g',thumb:PJ+'ipl_output.jpg',tags:['GPT-4','FAISS','Tavily','Pandas','TF-IDF + LSA','Python'],
 lead:`An <em>explicit while-loop ReAct agent</em> (no LangChain AgentExecutor) that routes questions across three tools — semantic search over IPL PDF reports, Pandas queries over match CSVs, and live web search — with a hard step cap and a structured JSON trace.`,
 links:[{l:'GitHub repository',u:GH+'IPL-Agentic-RAG-System',pri:1}],
 cards:[{t:'Tools',items:['<b>search_docs</b> — FAISS over IPL 2023–24 reports (TF-IDF + LSA, 256-d)','<b>query_data</b> — Pandas aggregations over match CSVs','<b>web_search</b> — Tavily for live news']},{t:'Safety',am:1,items:['Hard 8-step cap and loop detection','Off-topic refusals','Every step logged: tool, input, result, reason, duration']}],
 media:[{src:PJ+'ipl_output.jpg',cap:'Notebook output: structured query and FAISS retrieval'}]},

/* ---------------- 14 WELLNESS ---------------- */
{id:'wellness',title:'AI Student Wellness Coach',short:'Onboarding profile → Gemini-generated personalised wellness plan: workout, meals and a wellness check, saved locally.',
 sub:'Google Gemini, TypeScript, Vite',cat:['software','ai'],status:'',pill:'Web app',accent:'g',thumb:PJ+'wellness_ui.jpg',tags:['TypeScript','React','Vite','Gemini API'],
 lead:`A multi-step <em>onboarding</em> collects a student's profile (fitness level, goals, budget, schedule, resources), then the <em>Gemini API</em> builds a personalised wellness plan — workout, meal plan and a wellness check — shown on a dashboard and kept in local storage. Built in Google AI Studio with React, TypeScript and Vite.`,
 links:[{l:'GitHub repository',u:GH+'AI-Student-Wellness-Coach',pri:1}],
cards:[{t:'What it does',items:['<b>Onboarding</b> wizard (4 steps) builds the user profile','<b>Gemini</b> generates the plan; Dashboard shows workout, meal and wellness-check tabs','Profile and plan persist in <b>localStorage</b>; plan can be regenerated or reset']}],
 media:[{src:PJ+'wellness_ui.jpg',cap:'Onboarding, step 1 of 4 (local run)'}]},

/* ---------------- 15 SKILL EXCHANGE ---------------- */
{id:'skill',title:'Skill Exchange — E-Learning Platform',short:'Next.js platform connecting learners with expert instructors — catalogs, dashboards, payments, certificates.',
 sub:'Next.js, TypeScript, Firebase, Tailwind',cat:['software'],status:'',pill:'Full-stack',accent:'t',thumb:PJ+'skill_ui.jpg',tags:['Next.js','TypeScript','Firebase','Tailwind','shadcn/ui'],
 lead:`A full-stack <em>e-learning marketplace</em> with a searchable course catalog, separate student and instructor dashboards, progress tracking, payments, auto-issued certificates and per-course discussion forums.`,
 links:[{l:'GitHub repository',u:GH+'skill-exchange-platform',pri:1}],
 cards:[{t:'Stack',items:['Next.js + React + TypeScript, Tailwind & shadcn/ui','Firebase Auth, Firestore and Storage','Context API state, deployed on Vercel']}],
media:[{src:PJ+'skill_ui.jpg',cap:'SkillSwap landing page (local run)'}]},

/* ---------------- 16 2048 ---------------- */
{id:'g2048',title:'2048 — React Puzzle Game',short:'Classic 2048 recreated in React + SCSS with arrow-key controls and best-score tracking.',
 sub:'React, SCSS',cat:['software'],status:'',pill:'Web app',accent:'a',thumb:PJ+'g2048_game.jpg',tags:['React','SCSS','JavaScript'],
 lead:`A faithful <em>browser version of 2048</em> built with React and modular SCSS — arrow-key play, live and best score, one-click restart.`,
 links:[{l:'GitHub repository',u:GH+'2048-game',pri:1}],
media:[{src:PJ+'g2048_game.jpg',cap:'Mid-game after scripted arrow-key moves: score 184, 32 tile (local run)'}]}
];


const byId=Object.fromEntries(P_.map(p=>[p.id,p]));
/* keep old deep links (projects.html#p1 …) working */
Object.entries({p1:'slam',p2:'uavhw','mine-project':'mine',p3:'rl',p4:'autodock',p5:'monovo',p6:'codeopt',p7:'eva',p8:'ipl'}).forEach(([k,v])=>byId[k]=byId[v]);

const CAT={uav:'UAV',ugv:'UGV','air-ground':'Air–Ground',perception:'Perception',ai:'AI/ML',software:'Software'};
const stCls={hw:'st-hw',sim:'st-sim',wip:'st-wip','':'st-win'};
const href=id=>`project.html?id=${id}`;
const coverOf=p=>p.thumb||`assets/img/bg/p_${p.id}.webp`;
const splitTitle=t=>{const i=t.indexOf(' — ');return i>0?[t.slice(0,i),t.slice(i+3)]:[t,'']};
const playBtn=l=>`<button class="ov" aria-label="${l}" data-cursor="Play"><span class="ring"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" style="margin-left:3px"><polygon points="5,3 19,12 5,21"/></svg></span><span class="lbl">${l}</span></button>`;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

function card(p){
  const th=p.thumb?`<img src="${p.thumb}" alt="" loading="lazy" class="h-full w-full object-cover ${p.thumbPos||''}"/>`
    :`<div class="flex h-full w-full items-center justify-center p-8"><div class="h-full w-3/5 [&>svg]:h-full [&>svg]:w-full">${ART[p.art]||''}</div></div>`;
  return `<a class="pcard group reveal block text-left ${p.feat?'md:col-span-2':''}" href="${href(p.id)}" data-id="${p.id}" data-cat="${p.cat.join(' ')}" data-cursor="Open">
    <div class="pc-media relative overflow-hidden bg-surface ${p.feat?'aspect-[16/10] md:aspect-[21/9]':'aspect-[16/10]'}">${th}</div>
    <div class="mt-4 flex items-baseline justify-between gap-4 font-mono text-[10px] uppercase tracking-[.18em] text-dim"><span>${p.cat.map(c=>CAT[c]).join(', ')}</span>${p.pill?`<span class="st ${stCls[p.status||'']}">${p.pill}</span>`:''}</div>
    <h3 class="mt-2 font-display text-[1.12rem] font-semibold leading-snug tracking-[-.015em] transition-colors group-hover:text-ice">${p.title}</h3>
    <p class="mt-2 max-w-xl text-sm leading-relaxed text-dim">${p.short}</p>
    <p class="mt-3 font-mono text-[10px] uppercase tracking-[.1em] text-dim/70">${p.tags.slice(0,4).join(' / ')}</p></a>`;
}

/* The clicked image carries a view-transition name, so the browser morphs it into the cover of the case page. */
const VT='case-img';
function nameForMorph(el){
  document.querySelectorAll('.vt-on').forEach(e=>{e.style.viewTransitionName='';e.classList.remove('vt-on')});
  if(el&&!reduce){el.style.viewTransitionName=VT;el.classList.add('vt-on')}
}
addEventListener('pageshow',()=>nameForMorph(null));
document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
  const c=e.target.closest('.pcard');if(c){nameForMorph(c.querySelector('.pc-media'));return}
  const n=e.target.closest('.nx-card');if(n){nameForMorph(n.querySelector('.nx-img'));return}
  const o=e.target.closest('[data-open]');if(o){e.preventDefault();location.href=href(o.dataset.open)}
});

/* ---------------- grids (index.html featured, projects.html all) ---------------- */
function mount(){
  document.querySelectorAll('[data-grid]').forEach(g=>{
    const ids=g.dataset.grid==='all'?P_.map(p=>p.id):g.dataset.grid.split(',');
    const feat=(g.dataset.feat||'').split(',');
    g.innerHTML=ids.map(id=>{const p=byId[id];p.feat=feat.includes(id);return card(p)}).join('');
  });
  window.observeReveals&&observeReveals();
  const fb=document.getElementById('filters');
  if(fb){
    const grid=document.querySelector('[data-grid]'),cnt=document.getElementById('fcount'),feat=(grid.dataset.feat||'').split(',');
    const apply=f=>{let n=0;grid.querySelectorAll('.pcard').forEach(c=>{const ok=f==='all'||c.dataset.cat.split(' ').includes(f);c.classList.toggle('hide',!ok);if(ok)n++;
      c.classList.toggle('md:col-span-2',f==='all'&&feat.includes(c.dataset.id))});
      cnt.textContent=n+' of '+P_.length;
      fb.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===f))};
    fb.addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(b)apply(b.dataset.f)});
    apply('all');
  }
}

/* ---------------- case page ---------------- */
function words(s,start=0){let i=start;
  return s.split(' ').map(w=>`<span class="w">${[...w].map(c=>`<span class="chr" style="--i:${i++}">${c==='&'?'&amp;':c}</span>`).join('')}</span>`).join(' ')}

function figures(p){
  if(!p.metrics)return'';
  return `<dl class="cs-figs">${p.metrics.map(m=>{
    const n=/^\d+(\.\d+)?$/.test(m.v);const dec=n&&m.v.includes('.')?m.v.split('.')[1].length:0;
    return `<div><dt>${m.k}</dt><dd>${n?`<span class="count" data-to="${m.v}" data-dec="${dec}">${m.v}</span>`:m.v}${m.u?`<small>${m.u}</small>`:''}</dd></div>`}).join('')}</dl>`;
}

function facts(p){
  const note=p.note||[];const rows=[['Context',p.sub]];
  rows.push(['Status',(p.pill||'Complete')+(note[0]==='Status'?`. ${note[1]}`:'')]);
  rows.push(['Field',p.cat.map(c=>CAT[c]).join(', ')]);
  rows.push(['Stack',note[0]==='Stack'?note[1]:p.tags.join(', ')]);
  if(note[0]==='Images')rows.push(['Images',note[1]]);
  return `<dl class="cs-facts">${rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}

function flowHTML(p){
  return `<div class="flow" data-flow><svg class="flow-svg" aria-hidden="true"><path class="flow-base"/><path class="flow-live"/><circle class="flow-pkt" r="4.5"/></svg>
    <div class="flow-nodes" role="list">${p.flow.boxes.map(b=>`<div class="fn ${b[2]?'hi':''}" role="listitem"><b>${b[0]}</b>${b[1]?`<span>${b[1]}</span>`:''}</div>`).join('')}</div></div>`;
}

function galleryHTML(p){
  const m=p.media;
  if(m.length===1)return `<figure class="cs-one ${m[0].light?'light':''}"><button data-zoom="${m[0].src}" data-cap="${m[0].cap}" data-cursor="Zoom"><img src="${m[0].src}" alt="${m[0].cap}" loading="lazy" decoding="async"/></button><figcaption>${m[0].cap}</figcaption></figure>`;
  return `<div class="fs" data-fs tabindex="0" aria-label="Gallery, scroll sideways">${m.map(x=>`<figure class="fs-item ${x.light?'light':''}"><button data-zoom="${x.src}" data-cap="${x.cap}" data-cursor="Drag"><img src="${x.src}" alt="${x.cap}" loading="lazy" decoding="async" draggable="false"/></button><figcaption>${x.cap}</figcaption></figure>`).join('')}</div>
    <div class="fs-ctl"><button type="button" data-step="-1">Previous</button><div class="fs-bar"><i></i></div><button type="button" data-step="1">Next</button></div>`;
}

function renderCase(root){
  const q=new URLSearchParams(location.search);
  const p=byId[q.get('id')||location.hash.slice(1)];
  const head=root.querySelector('#cs-head'),cover=root.querySelector('#cs-cover'),body=root.querySelector('#cs-body'),next=root.querySelector('#cs-next');
  if(!p){
    head.innerHTML=`<div class="wrap"><h1 class="cs-title">No project here</h1><p class="cs-short">That link does not match a project. The full list is one click away.</p><p class="mt-10"><a class="btn btn-ice" href="projects.html">All projects</a></p></div>`;
    cover.remove();body.remove();next.remove();return null;
  }
  if(p.id!==q.get('id'))history.replaceState(null,'',href(p.id));
  const i=P_.indexOf(p),nx=P_[(i+1)%P_.length],pv=P_[(i-1+P_.length)%P_.length];
  const [main,subt]=splitTitle(p.title);
  document.title=`${main} — Karthikeyan Manimaran`;
  const md=document.querySelector('meta[name=description]');if(md)md.setAttribute('content',p.short);

  head.innerHTML=`<div class="wrap">
    <h1 class="cs-title" aria-label="${p.title.replace(/"/g,'&quot;')}"><span class="cs-split" aria-hidden="true">${words(main)}</span>${subt?`<span class="cs-subt" aria-hidden="true">${subt}</span>`:''}</h1>
    <p class="cs-short">${p.short}</p></div>`;

  cover.innerHTML=`<div class="cv-pin"><figure class="cv-frame"><img src="${coverOf(p)}" alt="${main}" class="${p.thumbPos||''}" fetchpriority="high"/></figure></div>`;

  const secs=[['overview','Overview']];
  if(p.video)secs.push(['footage','Footage']);
  if(p.flow)secs.push(['architecture','Architecture']);
  if(p.cards)secs.push(['engineering','Engineering']);
  if(p.media)secs.push(['gallery','Gallery']);
  const links=p.links&&p.links.length?`<p class="cs-links">${p.links.map(l=>`<a class="btn ${l.pri?'btn-ice':'btn-line'}" href="${l.u}" target="_blank" rel="noopener">${l.l}</a>`).join('')}</p>`:'';

  body.innerHTML=`<div class="wrap cs-grid">
    <nav class="cs-toc" aria-label="On this page"><span class="toc-line" aria-hidden="true"><i></i></span>${secs.map(([id,t])=>`<a href="#${id}">${t}</a>`).join('')}</nav>
    <div class="cs-main">
      <section id="overview" class="cs-sec"><h2 class="cs-h">Overview</h2><p class="cs-lead">${p.lead}</p>${links}${figures(p)}${facts(p)}</section>
      ${p.video?`<section id="footage" class="cs-sec"><h2 class="cs-h">Footage</h2><div class="vf"><span class="rec">${p.video.sim?'Simulation':'Hardware'}</span>
        <video preload="none" playsinline loop muted poster="${p.video.poster}"><source src="${p.video.src}"/></video><div class="bar"></div>${playBtn(p.video.label)}</div><p class="fig-cap">${p.video.cap}</p></section>`:''}
      ${p.flow?`<section id="architecture" class="cs-sec"><h2 class="cs-h">Architecture</h2><p class="cs-note">${p.flow.label}. Scroll to send a signal through it.</p>${flowHTML(p)}</section>`:''}
      ${p.cards?`<section id="engineering" class="cs-sec"><h2 class="cs-h">Engineering</h2><div class="eng">${p.cards.map(c=>`<article><h3>${c.t}</h3><ul class="bul">${c.items.map(x=>`<li>${x}</li>`).join('')}</ul></article>`).join('')}</div></section>`:''}
      ${p.media?`<section id="gallery" class="cs-sec"><h2 class="cs-h">Gallery</h2><p class="cs-note">${p.media.length>1?'Drag or scroll sideways. Click any image to enlarge it.':'Click the image to enlarge it.'}</p>${galleryHTML(p)}</section>`:''}
    </div></div>`;

  const [nm,ns]=splitTitle(nx.title);
  next.innerHTML=`<div class="wrap">
    <p class="nx-nav"><a class="link" href="projects.html">All projects</a><a class="link" href="${href(pv.id)}">Previous: ${splitTitle(pv.title)[0]}</a></p>
    <a class="nx-card" href="${href(nx.id)}" data-cursor="Next">
      <span class="nx-k">Next project</span>
      <span class="nx-t">${nm}</span>
      <span class="nx-s">${ns||nx.short}</span>
      <span class="nx-img"><img src="${coverOf(nx)}" alt="" loading="lazy" class="${nx.thumbPos||''}"/></span>
    </a></div>`;
  window.initVideos&&initVideos(body);
  return p;
}

function caseMotion(root){
  const pin=root.querySelector('.cv-pin'),cv=root.querySelector('#cs-cover');
  const toc=root.querySelector('.cs-toc'),tocLinks=toc?[...toc.querySelectorAll('a')]:[],tocFill=toc&&toc.querySelector('.toc-line i');
  const main=root.querySelector('.cs-main'),secs=[...root.querySelectorAll('.cs-sec')];
  const flow=root.querySelector('[data-flow]'),fs=root.querySelector('[data-fs]'),nxImg=root.querySelector('.nx-img');
  const desk=()=>innerWidth>=1024;

  /* architecture: lay the nodes out in a snake, then draw one path through their centres */
  let F=null;
  function layoutFlow(){
    if(!flow)return;
    const nodes=[...flow.querySelectorAll('.fn')],cols=innerWidth>=768?3:1;
    nodes.forEach((n,k)=>{const r=Math.floor(k/cols),c=k%cols;n.style.gridRow=r+1;n.style.gridColumn=(r%2?cols-c:c+1)});
    const fr=flow.getBoundingClientRect(),svg=flow.querySelector('svg');
    svg.setAttribute('viewBox',`0 0 ${fr.width} ${fr.height}`);
    const pts=nodes.map(n=>{const r=n.getBoundingClientRect();return[r.left-fr.left+r.width/2,r.top-fr.top+r.height/2]});
    const d='M'+pts.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join(' L');
    const base=svg.querySelector('.flow-base'),live=svg.querySelector('.flow-live');
    base.setAttribute('d',d);live.setAttribute('d',d);
    const len=live.getTotalLength();let acc=0;const dist=pts.map((q,k)=>k?(acc+=Math.hypot(q[0]-pts[k-1][0],q[1]-pts[k-1][1])):0);
    live.style.strokeDasharray=len;F={nodes,len,dist,live,pkt:svg.querySelector('.flow-pkt')};
  }

  /* gallery: the strip runs past the column to the window edge; drag with the mouse */
  function layoutStrip(){
    if(!fs)return;
    fs.style.marginRight='';fs.style.paddingRight='';
    const gap=document.documentElement.clientWidth-fs.getBoundingClientRect().right;
    fs.style.marginRight=-gap+'px';fs.style.paddingRight=gap+'px';
  }
  if(fs){
    const bar=root.querySelector('.fs-bar i');
    const upd=()=>{const m=fs.scrollWidth-fs.clientWidth;bar.style.transform=`scaleX(${m>0?(.08+.92*fs.scrollLeft/m).toFixed(3):1})`};
    fs.addEventListener('scroll',upd,{passive:true});
    fs.querySelectorAll('img').forEach(im=>im.addEventListener('load',upd));addEventListener('resize',upd);
    root.querySelectorAll('.fs-ctl [data-step]').forEach(b=>b.addEventListener('click',()=>fs.scrollBy({left:+b.dataset.step*fs.clientWidth*.7,behavior:reduce?'auto':'smooth'})));
    let down=null,moved=0;
    fs.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;down={x:e.clientX,s:fs.scrollLeft};moved=0;fs.classList.add('drag')});
    addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.x;moved=Math.max(moved,Math.abs(dx));fs.scrollLeft=down.s-dx});
    addEventListener('pointerup',()=>{if(!down)return;down=null;fs.classList.remove('drag')});
    fs.addEventListener('click',e=>{if(moved>6){e.stopPropagation();e.preventDefault();moved=0}},true);
    upd();
  }

  const layout=()=>{layoutFlow();layoutStrip()};
  layout();addEventListener('resize',layout);
  if(document.fonts)document.fonts.ready.then(layout);
  addEventListener('load',layout);

  function frame(now){
    requestAnimationFrame(frame);
    const vh=innerHeight;
    // cover: the framed image opens up to the full window as the page scrolls
    if(pin){const r=cv.getBoundingClientRect();
      if(r.bottom>0&&r.top<vh){const p=reduce?1:desk()?clamp(-r.top/Math.max(1,r.height-vh)):clamp((vh-r.top)/(vh*1.1));
        pin.style.setProperty('--p',(1-Math.pow(1-p,2)).toFixed(4))}}
    // contents rail
    if(toc&&desk()){const mr=main.getBoundingClientRect();
      tocFill.style.transform=`scaleY(${clamp((vh*.4-mr.top)/mr.height).toFixed(4)})`;
      let a=0;secs.forEach((s,k)=>{if(s.getBoundingClientRect().top<vh*.4)a=k});
      tocLinks.forEach((l,k)=>l.classList.toggle('on',k===a))}
    // architecture: the trace draws itself and lights each block it reaches, then a packet keeps looping
    if(F){const r=flow.getBoundingClientRect();
      if(r.top<vh&&r.bottom>0){const fp=reduce?1:clamp((vh*.9-r.top)/(vh*.55+r.height*.5)),at=fp*F.len;
        F.live.style.strokeDashoffset=(F.len-at).toFixed(1);
        F.nodes.forEach((n,k)=>n.classList.toggle('lit',F.dist[k]<=at+1));
        if(!reduce){const s=fp>=1?((now/1000)*.18%1)*F.len:at,pt=F.live.getPointAtLength(s);
          F.pkt.setAttribute('cx',pt.x.toFixed(1));F.pkt.setAttribute('cy',pt.y.toFixed(1));F.pkt.style.opacity=fp>0?1:0}}}
    // next project: its cover is already opening as you reach the end
    if(nxImg){const r=nxImg.getBoundingClientRect();if(r.top<vh&&r.bottom>0){const p=reduce?1:clamp((vh-r.top)/(vh*.8));nxImg.style.setProperty('--q',p.toFixed(4))}}
  }
  requestAnimationFrame(frame);
}

const caseRoot=document.getElementById('case');
if(caseRoot){if(renderCase(caseRoot))caseMotion(caseRoot)}
else{
  /* old drawer links (projects.html#capstone) now go to the project's own page */
  const h=location.hash.slice(1);if(h&&byId[h]&&!document.getElementById(h)){location.replace(href(byId[h].id));return}
  mount();
}
})();
