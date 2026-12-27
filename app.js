/* ==========================================================================
   BMW M-Sport & Video Game UI Interactivity
   ========================================================================== */

import { 
    isFirebaseConfigured, 
    fetchSkills, 
    fetchProjects, 
    fetchCertifications, 
    fetchCheckpoints 
} from "./firebase-db.js";

document.addEventListener('DOMContentLoaded', async () => {
    
    // ==========================================================================
    // Synth Audio Controller (Web Audio API) - No files required!
    // ==========================================================================
    const audioToggle = document.getElementById('audio-toggle');
    const audioIcon = document.getElementById('audio-icon');
    const audioText = document.querySelector('.audio-text');
    let isMuted = true;
    let audioCtx = null;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    audioToggle.addEventListener('click', () => {
        initAudio();
        isMuted = !isMuted;
        if (isMuted) {
            audioIcon.className = 'fa-solid fa-volume-xmark';
            audioText.textContent = 'SOUND OFF';
        } else {
            audioIcon.className = 'fa-solid fa-volume-high';
            audioText.textContent = 'SOUND ON';
            playClickSound(); // Beep to confirm sound is on
        }
    });

    // Synthetic Sound: Menu Click (High Beep)
    function playClickSound() {
        if (isMuted || !audioCtx) return;
        try {
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1800, audioCtx.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
            
            osc.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(audioCtx.currentTime + 0.1);
        } catch (e) { console.log(e); }
    }

    // Synthetic Sound: Gear Shift (Mechanical click & clunk)
    function playGearShiftSound() {
        if (isMuted || !audioCtx) return;
        try {
            const now = audioCtx.currentTime;
            
            // High click
            const osc1 = audioCtx.createOscillator();
            const gain1 = audioCtx.createGain();
            osc1.type = 'triangle';
            osc1.frequency.setValueAtTime(800, now);
            osc1.frequency.setValueAtTime(200, now + 0.05);
            gain1.gain.setValueAtTime(0.15, now);
            gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
            osc1.connect(gain1);
            gain1.connect(audioCtx.destination);
            osc1.start();
            osc1.stop(now + 0.08);

            // Low clunk
            const osc2 = audioCtx.createOscillator();
            const gain2 = audioCtx.createGain();
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(80, now + 0.02);
            gain2.gain.setValueAtTime(0.2, now + 0.02);
            gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
            osc2.connect(gain2);
            gain2.connect(audioCtx.destination);
            osc2.start();
            osc2.stop(now + 0.15);
        } catch (e) { console.log(e); }
    }

    // Synthetic Sound: Engine Rev (Frequency Sweep)
    function playEngineRev(targetRPM) {
        if (isMuted || !audioCtx) return;
        try {
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();
            
            // Sawtooth waves simulate cylinder combustion
            osc.type = 'sawtooth';
            
            const startFreq = 65; // base idle
            const maxFreq = startFreq + (targetRPM * 1.5); // scale freq based on RPM value (0-100)
            
            osc.frequency.setValueAtTime(startFreq, now);
            osc.frequency.exponentialRampToValueAtTime(maxFreq, now + 0.25);
            osc.frequency.exponentialRampToValueAtTime(startFreq, now + 0.7);
            
            // Gain envelope
            gainNode.gain.setValueAtTime(0.08, now);
            gainNode.gain.exponentialRampToValueAtTime(0.12, now + 0.25);
            gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.7);
            
            // Custom low pass filter to make it sound beefy like a inline-6 or V10
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(250, now);
            filter.frequency.exponentialRampToValueAtTime(600, now + 0.25);
            filter.frequency.exponentialRampToValueAtTime(150, now + 0.7);
            
            osc.connect(filter);
            filter.connect(gainNode);
            gainNode.connect(audioCtx.destination);
            
            osc.start();
            osc.stop(now + 0.75);
        } catch (e) { console.log(e); }
    }

    // Synthetic Sound: Engine Start (Ignition crank and idle rev)
    function playEngineStart() {
        if (isMuted || !audioCtx) return;
        try {
            const now = audioCtx.currentTime;
            
            // Crank clicks
            for (let i = 0; i < 3; i++) {
                const oscC = audioCtx.createOscillator();
                const gainC = audioCtx.createGain();
                oscC.type = 'triangle';
                oscC.frequency.setValueAtTime(120 - (i*20), now + (i * 0.12));
                gainC.gain.setValueAtTime(0.12, now + (i * 0.12));
                gainC.gain.exponentialRampToValueAtTime(0.01, now + (i * 0.12) + 0.08);
                oscC.connect(gainC);
                gainC.connect(audioCtx.destination);
                oscC.start(now + (i * 0.12));
                oscC.stop(now + (i * 0.12) + 0.08);
            }
            
            // Ignition roar
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            const filter = audioCtx.createBiquadFilter();
            
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(50, now + 0.35);
            osc.frequency.exponentialRampToValueAtTime(250, now + 0.6);
            osc.frequency.exponentialRampToValueAtTime(70, now + 1.5);
            
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(100, now + 0.35);
            filter.frequency.exponentialRampToValueAtTime(800, now + 0.6);
            filter.frequency.exponentialRampToValueAtTime(200, now + 1.5);
            
            gain.gain.setValueAtTime(0.15, now + 0.35);
            gain.gain.exponentialRampToValueAtTime(0.2, now + 0.6);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 1.8);
            
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);
            
            osc.start(now + 0.35);
            osc.stop(now + 1.8);
        } catch (e) { console.log(e); }
    }

    // Synthetic Sound: Drift screech (white noise + resonance filter)
    function playDriftSound() {
        if (isMuted || !audioCtx) return;
        try {
            const now = audioCtx.currentTime;
            const bufferSize = audioCtx.sampleRate * 0.6; // 0.6s
            const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
            const data = buffer.getChannelData(0);
            
            // Fill buffer with white noise
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            
            const noise = audioCtx.createBufferSource();
            noise.buffer = buffer;
            
            const filter = audioCtx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1600, now);
            filter.frequency.exponentialRampToValueAtTime(1000, now + 0.5);
            filter.Q.setValueAtTime(3.0, now);
            
            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(0.06, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
            
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(audioCtx.destination);
            
            noise.start(now);
            noise.stop(now + 0.6);
        } catch (e) { console.log(e); }
    }

    // ==========================================================================
    // Press Start Screen Ignition
    // ==========================================================================
    const startOverlay = document.getElementById('start-overlay');
    const pressStartBtn = document.getElementById('press-start-btn');
    const activeGearIndicator = document.getElementById('active-gear-indicator');

    pressStartBtn.addEventListener('click', () => {
        initAudio();
        playEngineStart();
        
        // Add tire smoke trigger
        triggerDriftParticles();
        
        setTimeout(() => {
            startOverlay.classList.add('fade-out');
            activeGearIndicator.textContent = '1'; // Engage first gear
            playGearShiftSound();
            
            // Kickoff first gauge sweep
            setTimeout(() => {
                updateDials('frontend', 80);
                updateDials('backend', 85);
                updateDials('ai', 90);
                updateDials('design', 90);
            }, 600);
        }, 800);
    });

    // ==========================================================================
    // Navigation & HUD Gear Shifts
    // ==========================================================================
    const scrollContainer = document.getElementById('scroll-container');
    const navItems = document.querySelectorAll('.nav-item');
    const radarDots = document.querySelectorAll('.radar-dot');
    const sections = document.querySelectorAll('.scroll-section');
    const steeringWheelAsset = document.getElementById('steering-wheel-asset');
    
    // Map sections to gears (Gallery section removed, 6 speeds + Reverse)
    const sectionGears = {
        'home': '1',
        'about': '2',
        'skills': '3',
        'education': '4',
        'projects': '5',
        'tuning': '6',
        'contact': 'R'
    };

    // Map gears to steering wheel angles
    const gearAngles = {
        '1': 0,
        '2': 45,
        '3': 90,
        '4': 135,
        '5': 180,
        '6': 225,
        'R': -45
    };

    let currentGear = '1';
    let isScrollingProgrammatically = false;

    function selectSection(sectionId, gear) {
        if (!sectionId) return;
        
        isScrollingProgrammatically = true;
        
        // Play audio
        if (currentGear !== gear) {
            playGearShiftSound();
            currentGear = gear;
            activeGearIndicator.textContent = gear;
            
            // Trigger screen slide drift vibration
            triggerDriftParticles();
        }
        
        // Scroll section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        // Update Nav Menu UI
        navItems.forEach(item => {
            if (item.getAttribute('data-section') === sectionId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Update GPS radar dots
        radarDots.forEach(dot => {
            if (dot.getAttribute('data-section') === sectionId) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });

        // Update steering wheel rotation
        const angle = gearAngles[gear] !== undefined ? gearAngles[gear] : 0;
        steeringWheelAsset.style.transform = `rotate(${angle}deg)`;

        // Reset scroll lock flag
        setTimeout(() => {
            isScrollingProgrammatically = false;
        }, 800);
    }

    // Connect Nav menu clicks
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const sectionId = item.getAttribute('data-section');
            const gear = item.getAttribute('data-gear');
            selectSection(sectionId, gear);
        });
    });

    // Connect GPS Radar Dot clicks
    radarDots.forEach(dot => {
        dot.addEventListener('click', () => {
            const sectionId = dot.getAttribute('data-section');
            const gear = sectionGears[sectionId];
            selectSection(sectionId, gear);
        });
    });

    // Connect quick scroll anchors (View garage / contact buttons)
    document.querySelectorAll('.scroll-to-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const gear = sectionGears[targetId];
            selectSection(targetId, gear);
        });
    });

    // Track scroll event to auto-detect section in view and update gears
    scrollContainer.addEventListener('scroll', () => {
        if (isScrollingProgrammatically) return;

        let activeSectionId = 'home';
        let minDiff = Infinity;
        const containerTop = scrollContainer.getBoundingClientRect().top;

        sections.forEach(sec => {
            const rect = sec.getBoundingClientRect();
            // distance of top of section from top of container viewport
            const diff = Math.abs(rect.top - containerTop);
            if (diff < minDiff) {
                minDiff = diff;
                activeSectionId = sec.id;
            }
        });

        const gear = sectionGears[activeSectionId];
        
        // Highlight corresponding indicators
        navItems.forEach(item => {
            if (item.getAttribute('data-section') === activeSectionId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        radarDots.forEach(dot => {
            if (dot.getAttribute('data-section') === activeSectionId) {
                dot.classList.add('active');
            } else {
                dot.classList.remove('active');
            }
        });

        // Update active card boundary highlight
        sections.forEach(sec => {
            if (sec.id === activeSectionId) {
                sec.classList.add('active');
            } else {
                sec.classList.remove('active');
            }
        });

        // Rotate wheel and shift gear indicator
        if (currentGear !== gear) {
            playGearShiftSound();
            currentGear = gear;
            activeGearIndicator.textContent = gear;
            
            const angle = gearAngles[gear] !== undefined ? gearAngles[gear] : 0;
            steeringWheelAsset.style.transform = `rotate(${angle}deg)`;
        }
    });

    // ==========================================================================
    // Telemetry Dials (Gauge Needle Sweeps)
    // ==========================================================================
    
    // SVG Dasharray circumference is 2 * PI * R. R = 40. Circumference = 251.2
    // We only paint a semi-circle from top-left to top-right, about 188px stroke dashoffset.
    const CIRCUMFERENCE = 251.2;
    const MAX_GIRTH = 188; // Semi circle length

    function updateDials(gaugeType, val) {
        const needle = document.getElementById(`${gaugeType}-needle`);
        const readout = document.getElementById(`${gaugeType}-readout`);
        const gaugeCircle = document.querySelector(`#${gaugeType}-gauge .gauge-fg-circle`);

        if (!needle || !readout || !gaugeCircle) return;

        // Angle mapping: -90deg is 0% value, 90deg is 100% value (total sweep = 180deg)
        // or -120deg to 120deg. Let's do -120deg to 120deg for a realistic sports instrument feel (total 240deg sweep)
        const minAngle = -120;
        const maxAngle = 120;
        const angleSweep = maxAngle - minAngle;
        const angle = minAngle + ((val / 100) * angleSweep);

        needle.style.transform = `rotate(${angle}deg)`;

        // Readout styling
        if (gaugeType === 'backend') {
            readout.textContent = (val * 80).toFixed(0); // Simulate RPM up to 8000
        } else if (gaugeType === 'ai') {
            readout.textContent = (val / 50).toFixed(1); // Simulate Turbo boost up to 2.0 bar
        } else if (gaugeType === 'design') {
            if (val > 80) readout.textContent = 'F';
            else if (val > 40) readout.textContent = '1/2';
            else readout.textContent = 'E';
        } else {
            readout.textContent = (val * 2.2).toFixed(0); // Simulate speed up to 220 km/h
        }

        // SVG stroke offset: 188 represents empty, 0 represents full sweep
        const offset = MAX_GIRTH - ((val / 100) * MAX_GIRTH);
        gaugeCircle.style.strokeDashoffset = offset;
    }

    // Hook skill items hover events to sweep needles
    function bindSkillHovers() {
        document.querySelectorAll('.skills-list li').forEach(item => {
            item.addEventListener('mouseenter', () => {
                const val = parseInt(item.getAttribute('data-val'));
                const categoryType = item.closest('.skill-category').getAttribute('data-type');
                
                updateDials(categoryType, val);
                
                // Synthesize short acceleration engine sound
                playEngineRev(val);
            });
        });
    }
    bindSkillHovers();

    // ==========================================================================
    // Interactive Project Showroom (Car Garage)
    // ==========================================================================
    const showroomCarImg = document.getElementById('showroom-car-img');
    const projTitle = document.getElementById('proj-title');
    const projBadge = document.getElementById('proj-badge');
    const projStack = document.getElementById('proj-stack');
    const projMechanics = document.getElementById('proj-mechanics');
    const projFeatures = document.getElementById('proj-features');
    const showroomCanvas = document.querySelector('.car-showroom-canvas-refined');

    const projectData = {
        'code-architect': {
            title: 'Code-Architect AI',
            badge: 'FLAGSHIP AI PROJECT',
            stack: 'Python, OpenAI, OpenCV, Three.js, GitHub API',
            mechanics: 'Enterprise Repository Intelligence',
            features: [
                'Transforms complex code repositories into interactive 3D graphs',
                'Generates automated structural documentation using NLP engines',
                'Performs automated risk auditing to isolate technical debt',
                'Accelerates developers onboarding and architectural oversight'
            ]
        },
        'lexguard': {
            title: 'LexGuard AI',
            badge: 'PREMIUM SHOWCASE PROJECT',
            stack: 'Python, PyTorch, HuggingFace, Streamlit, NLP',
            mechanics: 'Intelligent Legal Assistant',
            features: [
                'Automated legal FIR drafting using customized prompt layers',
                'Intelligent semantic search across IPC (Indian Penal Code) & BNS laws',
                'Integrates bail prediction heuristics based on crime classifications',
                'Provides legal document summaries and compare charts'
            ]
        },
        'realtime-video': {
            title: 'Real-Time Video Recognition Analysis',
            badge: 'AI & COMPUTER VISION STACK',
            stack: 'Python, OpenCV, TensorFlow, Machine Learning',
            mechanics: 'Live Object Detection Engine',
            features: [
                'Processes camera feeds in real-time for live frame analysis',
                'Detects and categorizes multiple object vectors concurrently',
                'Optimized model architecture for low latency and high accuracy',
                'Configured drawing boundaries with alert zones'
            ]
        },
        'cineinsight': {
            title: 'CineInsight Analytics',
            badge: 'DATA ANALYTICS PLATFORM',
            stack: 'Python, Pandas, NumPy, Matplotlib, Seaborn',
            mechanics: 'Netflix Movie & Audience Trend Auditor',
            features: [
                'Audits Netflix datasets to track global release curves',
                'Plots genre popularity trends and audience sentiment charts',
                'Visualizes streaming insights via premium dashboard charts',
                'Assesses rating categories and regional demographics'
            ]
        },
        'youtube-sentiment': {
            title: 'YouTube Mining & Sentiment Analysis',
            badge: 'NLP & DATA MINING STACK',
            stack: 'Python, YouTube Data API, NLTK, VADER',
            mechanics: 'Comment Mining Sentiment Aggregator',
            features: [
                'Mines video comments, review replies, and metadata using YouTube API',
                'Applies VADER NLP classifier to isolate positive/negative curves',
                'Aggregates audience feedback trends for creator analytics',
                'Exports custom charts showing comment velocity and ratios'
            ]
        }
    };

    function bindProjectClicks() {
        const carSelectorBtns = document.querySelectorAll('.car-selector-btn');
        carSelectorBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const carType = btn.getAttribute('data-car');
                const projKey = btn.getAttribute('data-project');
                
                // Set active selector button state
                carSelectorBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Trigger slide drift animation
                showroomCanvas.classList.remove('drift-action');
                void showroomCanvas.offsetWidth; // Trigger reflow to restart animation
                showroomCanvas.classList.add('drift-action');

                playDriftSound();
                triggerDriftParticles();

                // Swap Image
                showroomCarImg.src = `assets/car_${carType}.png`;

                // Update content panel
                const data = projectData[projKey];
                if (data) {
                    projTitle.textContent = data.title;
                    projBadge.textContent = data.badge;
                    projStack.textContent = data.stack;
                    projMechanics.textContent = data.mechanics;
                    
                    projFeatures.innerHTML = '';
                    data.features.forEach(feat => {
                        const li = document.createElement('li');
                        li.textContent = feat;
                        projFeatures.appendChild(li);
                    });
                }
            });
        });
    }
    bindProjectClicks();

    // ==========================================================================
    // Dynamic Content Loading (Firebase Firestore with Static Fallback)
    // ==========================================================================
    async function loadDynamicContent() {
        if (!isFirebaseConfigured()) {
            console.log("ℹ️ Running in static fallback mode.");
            return;
        }

        console.log("🔄 Fetching dynamic data from Firestore...");
        
        // 1. Fetch Skills
        const dbSkills = await fetchSkills();
        if (dbSkills) {
            console.log("Loaded skills from Firestore:", dbSkills);
            const categories = ['frontend', 'backend', 'ai', 'design'];
            categories.forEach(cat => {
                const listEl = document.getElementById(`skills-${cat}`);
                if (listEl) listEl.innerHTML = '';
            });

            dbSkills.forEach(skill => {
                const listEl = document.getElementById(`skills-${skill.category}`);
                if (listEl) {
                    const li = document.createElement('li');
                    li.setAttribute('data-val', skill.value);
                    li.textContent = skill.name;
                    listEl.appendChild(li);
                }
            });
            bindSkillHovers();
        }

        // 2. Fetch Projects
        const dbProjects = await fetchProjects();
        if (dbProjects) {
            console.log("Loaded projects from Firestore:", dbProjects);
            const selectorList = document.getElementById('projects-selector-list');
            if (selectorList) {
                selectorList.innerHTML = '';
                const newProjectData = {};
                
                const carNames = {
                    'e60_m5': 'E60 M5',
                    'f82_m4': 'F82 M4',
                    'm3_e92': 'E92 M3',
                    '850_csi': '850 CSi',
                    'f10_m5': 'F10 M5',
                    'car_m4_gt3': 'M4 GT3',
                    'm4_gt3': 'M4 GT3'
                };

                dbProjects.forEach((proj, index) => {
                    const key = proj.id;
                    newProjectData[key] = {
                        title: proj.title,
                        badge: proj.badge,
                        stack: proj.stack,
                        mechanics: proj.mechanics,
                        features: Array.isArray(proj.features) ? proj.features : []
                    };

                    const carName = carNames[proj.carType] || proj.carType.replace('_', ' ').toUpperCase();
                    const activeClass = index === 0 ? 'active' : '';

                    const btnHtml = `
                        <div class="car-selector-btn ${activeClass}" data-car="${proj.carType}" data-project="${key}">
                            <div class="btn-top-info">
                                <span class="car-title-label">${carName}</span>
                                <span class="class-label">${proj.classLabel || 'CLASS S'}</span>
                            </div>
                            <span class="project-tag">${proj.title}</span>
                            <div class="mini-spec-bars">
                                <span class="bar-fill blue" style="width: ${80 + Math.random() * 15}%;"></span>
                                <span class="bar-fill red" style="width: ${75 + Math.random() * 20}%;"></span>
                            </div>
                        </div>
                    `;
                    selectorList.insertAdjacentHTML('beforeend', btnHtml);
                });

                Object.assign(projectData, newProjectData);
                bindProjectClicks();
                
                const firstBtn = selectorList.querySelector('.car-selector-btn');
                if (firstBtn) {
                    firstBtn.click();
                }
            }
        }

        // 3. Fetch Certifications & Internships
        const dbCerts = await fetchCertifications();
        if (dbCerts) {
            console.log("Loaded certifications from Firestore:", dbCerts);
            const internshipsList = document.getElementById('internships-list');
            const certificationsList = document.getElementById('certifications-list');
            
            if (internshipsList) internshipsList.innerHTML = '';
            if (certificationsList) certificationsList.innerHTML = '';

            let internshipCount = 1;
            dbCerts.forEach(cert => {
                if (cert.type === 'internship') {
                    if (internshipsList) {
                        const partNumber = String(internshipCount).padStart(2, '0');
                        const cardHtml = `
                            <div class="tune-card">
                                <div class="tune-header">
                                    <span class="tune-part">PART ${partNumber}: ${cert.title.toUpperCase()}</span>
                                    <span class="tune-duration">${cert.durationOrProvider.toUpperCase()}</span>
                                </div>
                                <h4>${cert.organization}</h4>
                                <p class="tune-focus">${cert.description}</p>
                            </div>
                        `;
                        internshipsList.insertAdjacentHTML('beforeend', cardHtml);
                        internshipCount++;
                    }
                } else {
                    if (certificationsList) {
                        let iconClass = 'fa-cubes';
                        const titleLower = cert.title.toLowerCase();
                        if (titleLower.includes('machine') || titleLower.includes('deep') || titleLower.includes('learning') || titleLower.includes('ai') || titleLower.includes('brain')) {
                            iconClass = 'fa-brain';
                        } else if (titleLower.includes('data') || titleLower.includes('analytics') || titleLower.includes('chart') || titleLower.includes('line')) {
                            iconClass = 'fa-chart-line';
                        } else if (titleLower.includes('security') || titleLower.includes('cyber') || titleLower.includes('shield')) {
                            iconClass = 'fa-shield-halved';
                        }
                        
                        const tileHtml = `
                            <div class="mod-tile">
                                <i class="fa-solid ${iconClass} glow-icon"></i>
                                <div class="mod-info">
                                    <strong>${cert.title}</strong>
                                    <span>${cert.durationOrProvider}</span>
                                </div>
                            </div>
                        `;
                        certificationsList.insertAdjacentHTML('beforeend', tileHtml);
                    }
                }
            });
        }

        // 4. Fetch Checkpoints (Education)
        const dbCheckpoints = await fetchCheckpoints();
        if (dbCheckpoints) {
            console.log("Loaded checkpoints from Firestore:", dbCheckpoints);
            const timelineContainer = document.getElementById('education-timeline-container');
            if (timelineContainer) {
                const trackLine = timelineContainer.querySelector('.track-line');
                timelineContainer.innerHTML = '';
                if (trackLine) timelineContainer.appendChild(trackLine);

                const sortedCheckpoints = dbCheckpoints.sort((a, b) => {
                    const yearA = parseInt(a.year) || 0;
                    const yearB = parseInt(b.year) || 0;
                    return yearB - yearA;
                });

                sortedCheckpoints.forEach((cp, index) => {
                    const activeClass = index === 0 ? 'active' : '';
                    const nodeHtml = `
                        <div class="checkpoint-node ${activeClass}">
                            <div class="flag-icon"><i class="fa-solid fa-flag-checkered"></i></div>
                            <div class="checkpoint-info">
                                <span class="checkpoint-meta">${cp.year} | ${cp.gpa}</span>
                                <h4>${cp.degree}</h4>
                                <span class="checkpoint-location">${cp.school}</span>
                                ${cp.focus ? `
                                <ul class="checkpoint-details">
                                    <li>Focus: ${cp.focus}</li>
                                </ul>` : ''}
                            </div>
                        </div>
                    `;
                    timelineContainer.insertAdjacentHTML('beforeend', nodeHtml);
                });
            }
        }
    }
    loadDynamicContent();

    // ==========================================================================
    // HTML5 Canvas Drift Smoke Particle System
    // ==========================================================================
    const canvas = document.getElementById('drift-smoke-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    class SmokeParticle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            this.size = Math.random() * 10 + 5;
            this.maxSize = Math.random() * 80 + 40;
            this.speedX = Math.random() * 6 - 3;
            this.speedY = Math.random() * -3 - 1;
            this.alpha = 0.5;
            this.decay = Math.random() * 0.01 + 0.005;
            // BMW M sport smoke accent colors mixed with tyre grey
            const colorChoices = [
                'rgba(240, 240, 245, ', // Grey-white tire smoke
                'rgba(0, 240, 255, ',   // Neon cyan smoke
                'rgba(255, 0, 85, ',    // Neon red smoke
                'rgba(0, 60, 255, '     // Neon blue smoke
            ];
            this.colorBase = colorChoices[Math.floor(Math.random() * colorChoices.length)];
        }

        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.size < this.maxSize) this.size += 1.5;
            this.alpha -= this.decay;
        }

        draw() {
            ctx.save();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.colorBase + this.alpha + ')';
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'rgba(0,0,0,0.5)';
            ctx.fill();
            ctx.restore();
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
            
            if (particles[i].alpha <= 0) {
                particles.splice(i, 1);
                i--;
            }
        }
        requestAnimationFrame(animateParticles);
    }
    animateParticles();

    function triggerDriftParticles() {
        // Spawn particles in center-bottom area (behind active screen card transitions or garage drift zones)
        const count = 30;
        const startX = window.innerWidth / 2;
        const startY = window.innerHeight * 0.8;
        
        for (let i = 0; i < count; i++) {
            particles.push(new SmokeParticle(startX + (Math.random() * 100 - 50), startY));
        }
    }

    // ==========================================================================
    // Ask Gopi AI Chatbot (Crew Radio Terminal)
    // ==========================================================================
    const chatbotInput = document.getElementById('chatbot-input');
    const chatbotSendBtn = document.getElementById('chatbot-send-btn');
    const chatbotBody = document.getElementById('chatbot-body');
    const quicktagBtns = document.querySelectorAll('.quicktag-btn');

    const chatbotKnowledge = {
        skills: 'Gopi is highly skilled in: \n- AI & ML (Deep Learning, NLP, OpenCV, Predictive Modeling)\n- Backend (Python, PHP, Java, SQL, MongoDB)\n- Frontend (HTML5, CSS3, JS, jQuery, Responsive, UI/UX Design)\n- Graphics (Adobe Photoshop, Illustrator, Canva, Portrait Art).',
        projects: 'His flagship projects are:\n1. **Code-Architect AI**: Repository analyzer that visualizes codebases in 3D and audits risk.\n2. **LexGuard AI**: Legal chatbot for FIR writing, bail predictions, and IPC law comparisons.\n3. **Real-Time Video Recognition**: Live object detection feed built on OpenCV.',
        education: 'Gopi\'s checkpoints list:\n- **MCA** at Bharathiar University (2024-2026) with 8.09 CGPA.\n- **BSc Computer Science** at Calicut University (2021-2024) with 6.208 CGPA.\n- **Higher Secondary** at KPRP HSS Kongad (86%).',
        internships: 'Tuning upgrades installed during:\n- **Python with AI Internship** (45 Days) at MECHPRO Technologies Coimbatore.\n- **Web Development Internship** (15 Days) at KINFRA Ottapalam.',
        certifications: 'Tuned up mod parts include:\n- Cyber Security Analyst (Red Team)\n- Machine Learning & Deep Learning (MathWorks)\n- Data Analytics (STAIR Progressive Minds)\n- Flutter Development (ATS).',
        contact: 'Connect with Gopi:\n- Email: gopikrishnaar2003@gmail.com\n- Phone: +91 9048084923\n- LinkedIn: linkedin.com/in/gopikrishna-ar\n- GitHub: github.com/GopikrishnaAR\n- Located in Palakkad, Kerala, India.',
        sketch: 'GOPIKRISHNA A R is an accomplished visual artist specialized in drawing human portrait sketches and graphic design layouts. While the gallery is currently disabled on this demo, you can check his other sections!'
    };

    function processChatQuery(query) {
        if (!query) return;

        // User bubble
        appendChatBubble(query, 'user');
        playClickSound();

        // Bot response lookup
        setTimeout(() => {
            const cleanQuery = query.toLowerCase().trim();
            let response = "> Crew Navigator: Signal lost. Repeat your coordinates. (Try asking about: skills, projects, education, internships, sketches, contact)";

            if (cleanQuery.includes('skill') || cleanQuery.includes('lang') || cleanQuery.includes('cod')) {
                response = chatbotKnowledge.skills;
            } else if (cleanQuery.includes('proj') || cleanQuery.includes('garage') || cleanQuery.includes('architect') || cleanQuery.includes('lexguard') || cleanQuery.includes('cine')) {
                response = chatbotKnowledge.projects;
            } else if (cleanQuery.includes('educat') || cleanQuery.includes('mca') || cleanQuery.includes('bsc') || cleanQuery.includes('college') || cleanQuery.includes('school')) {
                response = chatbotKnowledge.education;
            } else if (cleanQuery.includes('intern') || cleanQuery.includes('work') || cleanQuery.includes('kinfra') || cleanQuery.includes('mechpro')) {
                response = chatbotKnowledge.internships;
            } else if (cleanQuery.includes('certif') || cleanQuery.includes('course') || cleanQuery.includes('achievement')) {
                response = chatbotKnowledge.certifications;
            } else if (cleanQuery.includes('contact') || cleanQuery.includes('email') || cleanQuery.includes('linkedin') || cleanQuery.includes('phone') || cleanQuery.includes('social') || cleanQuery.includes('locat')) {
                response = chatbotKnowledge.contact;
            } else if (cleanQuery.includes('sketch') || cleanQuery.includes('art') || cleanQuery.includes('draw') || cleanQuery.includes('paint') || cleanQuery.includes('photo') || cleanQuery.includes('design')) {
                response = chatbotKnowledge.sketch;
            }

            appendChatBubble(response, 'bot');
        }, 400);
    }

    function appendChatBubble(text, sender) {
        const bubble = document.createElement('div');
        bubble.className = `chat-bubble ${sender}`;
        
        // Convert newlines to breaks
        const cleanText = text.replace(/\n/g, '<br>');
        bubble.innerHTML = `<span>${cleanText}</span>`;
        
        chatbotBody.appendChild(bubble);
        chatbotBody.scrollTop = chatbotBody.scrollHeight;
    }

    chatbotSendBtn.addEventListener('click', () => {
        const query = chatbotInput.value;
        if (query) {
            processChatQuery(query);
            chatbotInput.value = '';
        }
    });

    chatbotInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const query = chatbotInput.value;
            if (query) {
                processChatQuery(query);
                chatbotInput.value = '';
            }
        }
    });

    quicktagBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tag = btn.getAttribute('data-query');
            processChatQuery(btn.textContent);
        });
    });

    // ==========================================================================
    // Interactive Steering Wheel Controller
    // ==========================================================================
    const wheelRotator = document.getElementById('wheel-rotator');
    let isDragging = false;
    let startAngle = 0;
    let currentRotation = 0;

    // Connect steering wheel invisible click hubs to jump sections
    document.querySelectorAll('.wheel-button').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Stop trigger dragging
            const sectionId = btn.getAttribute('data-section');
            const gear = sectionGears[sectionId];
            selectSection(sectionId, gear);
        });
    });

    // Optional dragging wheel controller logic
    wheelRotator.addEventListener('mousedown', (e) => {
        isDragging = true;
        const rect = wheelRotator.getBoundingClientRect();
        const center = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        };
        startAngle = Math.atan2(e.clientY - center.y, e.clientX - center.x);
        wheelRotator.style.transition = 'none'; // disable transitions while dragging
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        const rect = wheelRotator.getBoundingClientRect();
        const center = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
        };
        const angle = Math.atan2(e.clientY - center.y, e.clientX - center.x);
        const diff = angle - startAngle;
        currentRotation = diff * (180 / Math.PI);
        
        // Spin the asset graphic
        steeringWheelAsset.style.transform = `rotate(${currentRotation}deg)`;
    });

    document.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false;
        wheelRotator.style.transition = 'transform 0.3s ease-out';
        
        // Calculate closest gear based on angle quadrant and jump
        // -45 to 315 range
        let angle = currentRotation % 360;
        if (angle < -45) angle += 360;

        let closestSection = 'home';
        let closestGear = '1';
        let minDiff = Infinity;

        for (const [gearKey, baseAngle] of Object.entries(gearAngles)) {
            const diff = Math.abs(angle - baseAngle);
            if (diff < minDiff) {
                minDiff = diff;
                closestGear = gearKey;
            }
        }

        // Find matching section for gear
        for (const [secId, gearVal] of Object.entries(sectionGears)) {
            if (gearVal === closestGear) {
                closestSection = secId;
                break;
            }
        }

        selectSection(closestSection, closestGear);
    });

    // ==========================================================================
    // Lightbox Zoom (Gallery Removed)
    // ==========================================================================
    const lightboxModal = document.getElementById('gallery-lightbox');
    const lightboxClose = document.querySelector('.lightbox-close');

    if (lightboxClose && lightboxModal) {
        lightboxClose.addEventListener('click', () => {
            lightboxModal.style.display = 'none';
            playClickSound();
        });

        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal) {
                lightboxModal.style.display = 'none';
                playClickSound();
            }
        });
    }

    // ==========================================================================
    // Console Comms Transmission Handler (Direct Mailto Integration)
    // ==========================================================================
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('.form-submit-btn');
            const originalBtnText = submitBtn.innerHTML;
            
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<span class="btn-color-block red"></span>TRANSMITTING SIGNAL... <i class="fa-solid fa-spinner fa-spin"></i>`;
            
            const name = document.getElementById('frm-name').value;
            const email = document.getElementById('frm-email').value;
            const message = document.getElementById('frm-msg').value;
            
            const subject = encodeURIComponent(`New Portfolio Message from ${name}`);
            const body = encodeURIComponent(`Sender Name: ${name}\nSender Email: ${email}\n\nMessage:\n${message}`);
            
            // Trigger mailto client
            window.location.href = `mailto:gopikrishnaar2003@gmail.com?subject=${subject}&body=${body}`;
            
            contactForm.reset();
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        });
    }

});
