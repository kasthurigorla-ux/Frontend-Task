/* ==========================================================================
   AgriConnect Hub - Frontend Interactive Engine
   ========================================================================== */

// --- GLOBAL APPLICATION STATE ---
const state = {
    soilMoisture: 42,
    isMotorOn: false,
    motorRuntime: 0, // minutes
    motorIntervalId: null,
    moistureIntervalId: null,
    sensorDegradeIntervalId: null,
    
    // In-memory Log database
    motorLog: [
        { time: '16:40:12', msg: 'Smart Irrigation: Motor switched OFF automatically (Duration: 20m)' },
        { time: '16:20:00', msg: 'Smart Irrigation: Auto-mode triggered. Soil moisture fell below 40%' },
        { time: '14:15:30', msg: 'Direct Market: Listed 150kg of "Fresh Organic Tomatoes" at ₹35/kg' },
        { time: '12:30:15', msg: 'AI Scanner: Diagnosed Corn Rust with 89% confidence. Treatment recommended' }
    ],

    // Product Listings database
    marketItems: [
        { id: 1, title: 'Fresh Organic Tomatoes', category: 'Vegetables', price: 35, quantity: 500, location: 'Nashik, Maharashtra', desc: 'Freshly harvested vine tomatoes. Organic compost fertilizer used. Zero pesticide residues.', seller: 'Suresh Kumar', image: 'tomatoes' },
        { id: 2, title: 'Premium Golden Wheat', category: 'Grains', price: 28, quantity: 2000, location: 'Ludhiana, Punjab', desc: 'High gluten golden wheat crop. Sun-dried and moisture-controlled. Perfect for premium chapati flour.', seller: 'Gurpreet Singh', image: 'wheat' },
        { id: 3, title: 'Fresh Royal Gala Apples', category: 'Fruits', price: 120, quantity: 300, location: 'Shimla, Himachal Pradesh', desc: 'Directly sourced juicy red apples from Shimla orchards. Handpicked grade-A selection.', seller: 'Anil Thakur', image: 'apples' },
        { id: 4, title: 'Organic Premium Potatoes', category: 'Vegetables', price: 24, quantity: 800, location: 'Hassan, Karnataka', desc: 'Soil-grown red skin potatoes, rich starch, harvested weekly.', seller: 'Ramesh Patel', image: 'potatoes' }
    ],

    // Farmer's personal listings
    farmerListings: [
        { id: 4, title: 'Organic Premium Potatoes', price: 24, quantity: 800, location: 'Hassan, Karnataka', date: '2026-06-15', status: 'Active', image: 'potatoes' }
    ],

    // Forum Topics database
    forumPosts: [
        { 
            id: 1, 
            author: 'Suresh Kumar', 
            avatar: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=120', 
            time: '2 hours ago', 
            tag: 'Diseases', 
            title: 'Yellow spots appearing on my potato leaf margins. What is this?', 
            body: 'Over the last 4 days, my early-sown potato crop is showing yellowish ring-like spots on the lower leaf canopy. Water frequency is every 3 days. Any quick cure recommendation?', 
            upvotes: 14, 
            liked: false, 
            comments: [
                { user: 'Gurpreet Singh', text: 'Looks like early blight. Check for concentric rings in the spots. If yes, spray copper fungicide.' }
            ] 
        },
        { 
            id: 2, 
            author: 'Gurpreet Singh', 
            avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=120', 
            time: '5 hours ago', 
            tag: 'Irrigation', 
            title: 'Best timer interval for solar drip irrigation during summer heat?', 
            body: 'Setting up a new 5HP solar borewell system. Should I split drip cycles to 10 mins morning and 15 mins evening, or run once at 25 mins early morning? Sand-loam soil type.', 
            upvotes: 9, 
            liked: false, 
            comments: [
                { user: 'Ramesh Patel', text: 'Splitting is always better. It prevents deep seepage loss and keeps the root zone humid during noon heat.' }
            ] 
        }
    ],

    // Action checklist tasks
    tasks: [
        { id: 1, text: 'Calibrate Soil Moisture Sensors', category: 'Sensor Hub', priority: 'High', date: 'Due: Today', done: false },
        { id: 2, text: 'Apply Organic Neem spray on Tomatoes', category: 'Pest Control', priority: 'High', date: 'Due: Tomorrow', done: false },
        { id: 3, text: 'Clean Water Pump intake filter', category: 'Irrigation', priority: 'Medium', date: 'Due: In 2 Days', done: true },
        { id: 4, text: 'Harvest Gala Apples from Plot B', category: 'Marketplace', priority: 'Medium', date: 'Due: In 4 Days', done: false }
    ],

    // Settings
    irrigationAuto: false,
    irrigationThreshold: 45,
    irrigationTimer: 15, // minutes
    
    // Currently viewed checkout crop
    activeCheckoutCrop: null
};

// --- CROP DIAGNOSIS DATASET ---
const diagnosticDatabase = {
    tomato_early_blight: {
        severity: 'Critical',
        crop: 'Tomato Crop',
        disease: 'Early Blight (Alternaria solani)',
        confidence: '94%',
        description: 'Early blight is caused by the fungus Alternaria solani. It affects leaves, stems, and fruits, creating dark, concentric circular spots resembling target boards, leading to leaf drop, stem lesions, and substantial yield drop.',
        organic: 'Apply organic copper fungicides or spray diluted Neem Oil extract (1%). Remove infected lower branches to avoid spore splash-back. Practice deep tillage after crop removal.',
        chemical: 'Mancozeb 75% WP or Chlorothalonil',
        dosage: 'Dosage: 2g per Liter of water. Spray at 7 to 10-day intervals during warm, damp seasonal pockets.',
        prevention: [
            'Water plant base directly instead of overhead leaf watering.',
            'Keep lower branches pruned off the ground to facilitate airflow.',
            'Lay crop rotation programs avoiding Solanaceae family plants for 2 seasons.'
        ]
    },
    rice_blast: {
        severity: 'Critical',
        crop: 'Rice Crop',
        disease: 'Rice Blast (Magnaporthe oryzae)',
        confidence: '91%',
        description: 'Blast is a destructive fungal pathogen causing spindle-shaped spots with gray centers on leaves. In later phases, it attacks the neck (neck rot) or nodes, causing stem collapses and blank grain heads.',
        organic: 'Treat seeds with bio-agent Trichoderma viride. Maintain a uniform water depth of 5-10cm to reduce blast severity. Spray silica-rich compost extracts.',
        chemical: 'Tricyclazole 75% WP or Isoprothiolane 40% EC',
        dosage: 'Dosage: 0.6g Tricyclazole per Liter of water. Apply at early leaf blast onset or early heading state.',
        prevention: [
            'Sow blast-resistant varieties suited for your agro-climate.',
            'Avoid excessive nitrogen fertilizers which make crop tissue soft and susceptible.',
            'Burn crop stubbles of infected fields to eliminate spores.'
        ]
    },
    corn_rust: {
        severity: 'Moderate',
        crop: 'Corn Crop',
        disease: 'Common Rust (Puccinia sorghi)',
        confidence: '88%',
        description: 'Common rust is caused by Puccinia sorghi, causing small, powdery golden-brown pustules on both upper and lower leaf surfaces. Heavy infestations limit photosynthetic capacity and disrupt grain fill.',
        organic: 'Dust leaves with sulfur powders during morning hours. Ensure wide plant spacing. Apply seaweed extracts to boost leaf immunity.',
        chemical: 'Propiconazole 25% EC or Tebuconazole',
        dosage: 'Dosage: 1ml Propiconazole per Liter of water. Spray if symptoms cover more than 10% of leaf area.',
        prevention: [
            'Sow high-yield rust-resistant corn hybrid seeds.',
            'Keep fields clear of wild grasses which act as secondary hosts.',
            'Rotate crops with broadleaf plants like soybeans or cotton.'
        ]
    },
    healthy_wheat: {
        severity: 'Healthy',
        crop: 'Wheat Crop',
        disease: 'Healthy Plant Leaf (No Disease)',
        confidence: '98%',
        description: 'The leaf cells show standard green chlorophyll distribution with no signs of fungal lesions, pustules, or cellular degradation. Plant vigor, water content, and nitrogen levels appear within optimal ranges.',
        organic: 'Maintain standard compost feeding cycles. Apply liquid bio-fertilizers (Jeevamrutha) to build soil micro-flora.',
        chemical: 'Chemical interventions are NOT recommended.',
        dosage: 'No pesticide spray required. Saves chemical costs and protects soil health.',
        prevention: [
            'Monitor moisture levels to keep root aeration high.',
            'Continue weekly visual inspections on leaf margins.',
            'Practice clean cultivation procedures.'
        ]
    }
};

// --- EDUCATIONAL ARTICLE DATABASE ---
const articleDatabase = {
    drip_irrigation: {
        tag: 'Water Conservation',
        title: 'Drip Irrigation System Layout',
        meta: 'Written by Dr. Priya Sharma • Published June 2026',
        image: 'https://images.unsplash.com/photo-1593113630400-ea4288922497?auto=format&fit=crop&q=80&w=600',
        body: `
            <h4>1. What is Drip Irrigation?</h4>
            <p>Drip irrigation, sometimes called trickle irrigation, is a water-conserving method that applies water slowly and directly to the soil root zone. Because it minimizes evaporation, runoff, and weed growth, it utilizes up to 60% less water than traditional flood irrigation.</p>
            
            <h4>2. Core Layout Components</h4>
            <ul>
                <li><strong>Main Line &amp; Sub-mains:</strong> Heavy-duty PVC pipes that carry water from the pump motor source to individual field plots.</li>
                <li><strong>Control Valves &amp; Filters:</strong> Vital to regulate flow pressure and screen out soil particles that block narrow emitter openings.</li>
                <li><strong>Lateral Drip Tapes:</strong> Flexible thin tubing running along crop rows containing built-in emitter points spaced 30-40cm apart.</li>
            </ul>

            <h4>3. Step-by-Step Installation</h4>
            <p>First, analyze your field slope. Lay the sub-main lines perpendicular to the slope. Connect laterals along the crop rows, securing the end-caps. Install a screen filter (120 mesh) at the pump output. Start the pump at low pressure (1.5 bar) to check for leakages or clogged emitters.</p>

            <h4>4. Best Maintenance Practices</h4>
            <p>Flush laterals twice a month by opening the end-caps while the pump is active. Acid-treat lines annually with diluted phosphoric acid if water is rich in calcium carbonates (hard water) to prevent chalk blockages.</p>
        `
    },
    crop_rotation: {
        tag: 'Soil Nutrition',
        title: 'Principles of Crop Rotation',
        meta: 'Written by Agronomist Suresh Kumar • Published April 2026',
        image: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?auto=format&fit=crop&q=80&w=600',
        body: `
            <h4>1. Scientific Principle</h4>
            <p>Different crops consume varying nutrients and host unique microbial systems. Continuous monoculture exhausts target minerals and allows pathogen loads to multiply. Rotating crop families breaks disease cycles and naturally enhances fertility.</p>
            
            <h4>2. The 3-Year Rotation Strategy</h4>
            <ul>
                <li><strong>Year 1 (Heavy Feeders):</strong> Corn, Tomatoes, or Brassicas which consume massive amounts of nitrogen.</li>
                <li><strong>Year 2 (Legumes/Nitrogen Fixers):</strong> Peas, Beans, or Groundnuts which form symbiotic relationships with Rhizobium bacteria to restore soil nitrogen.</li>
                <li><strong>Year 3 (Root/Tuber Crops):</strong> Potatoes, Carrots, or Onions which break up deep soil layers and extract nutrients from lower zones.</li>
            </ul>

            <h4>3. Ecological Advantages</h4>
            <p>Rotations reduce weed density by alternating between broad canopy crops (smothering weeds) and row crops. Fungal leaf spores of early blight die off when their host plant (e.g. Tomato) is replaced with legumes next season.</p>
        `
    },
    organic_pest: {
        tag: 'Pest Control',
        title: 'Organic Pest Management (IPM)',
        meta: 'Written by Dr. Priya Sharma • Published May 2026',
        image: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=600',
        body: `
            <h4>1. Concept of Integrated Pest Management</h4>
            <p>IPM does not seek complete insect eradication, which collapses food webs. Instead, it aims to keep pest populations below the Economic Injury Level (EIL) using biological controls first, minimizing pesticide use.</p>
            
            <h4>2. Natural Neem Spray Formulation</h4>
            <p>Mix 15-20ml of pure cold-pressed Neem Oil with 1 Liter of water. Add 2-3 drops of mild liquid soap to act as an emulsifier. Spray leaves during late afternoons. Neem contains <i>azadirachtin</i> which disrupts insect growth and feeding cycles.</p>

            <h4>3. Physical Barriers and Trap Crops</h4>
            <ul>
                <li><strong>Yellow Sticky Traps:</strong> Place card traps to capture small flies, whiteflies, and aphids.</li>
                <li><strong>Trap Crops:</strong> Grow Marigolds around Tomato borders. Nematodes and caterpillars feed on the marigolds, sparing the cash crop.</li>
            </ul>
        `
    },
    hydroponics: {
        tag: 'Innovative Farming',
        title: 'Hydroponic Farming Setup for Smallholders',
        meta: 'Written by Tech Farm Innovators • Published January 2026',
        image: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?auto=format&fit=crop&q=80&w=600',
        body: `
            <h4>1. What is Hydroponics?</h4>
            <p>Hydroponics is growing crops in soil-less inert substrates (like coco peat, clay pebbles, or water), feeding plants directly with water-dissolved mineral nutrient solutions. This technique allows 90% water saving and vertical space piling.</p>
            
            <h4>2. Low-Cost NFT (Nutrient Film Technique) Layout</h4>
            <p>Setup a series of sloping 4-inch PVC drainage pipes. Cut 2-inch holes along the top. Place plants inside mesh cups filled with coco coir. Pump nutrient-rich water through the pipes, allowing it to trickle over the exposed roots before draining back to the reservoir.</p>

            <h4>3. Nutrient and pH Balancing</h4>
            <p>Maintain electrical conductivity (EC) between 1.2 to 1.8 mS/cm and pH levels strictly between 5.8 and 6.5. Deviations block plant roots from taking up calcium or magnesium, causing leaf spots.</p>
        `
    }
};

// --- INITIALIZATION ON DOCUMENT LOAD ---
document.addEventListener("DOMContentLoaded", () => {
    // Current Local Date display
    const dateElement = document.getElementById("header-date");
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const today = new Date();
    dateElement.textContent = today.toLocaleDateString('en-US', options);

    // Initial state rendering
    renderDashboard();
    renderMarket();
    renderForum();
    renderTasks();
    initSensors();
    logConsole("System booted. Connected to IoT Gateway Nashik-Hub-04.");

    // Hook Up Navigation Click Handlers
    document.querySelectorAll(".nav-item").forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            const tabId = item.getAttribute("data-tab");
            switchTab(tabId);
        });
    });

    // Hook Up Subnav Navigation inside Marketplace
    document.querySelectorAll("[data-market-pane]").forEach(btn => {
        btn.addEventListener("click", () => {
            const paneId = btn.getAttribute("data-market-pane");
            
            document.querySelectorAll("[data-market-pane]").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            document.querySelectorAll(".market-pane").forEach(p => p.classList.remove("active"));
            document.getElementById(`market-pane-${paneId}`).classList.add("active");
        });
    });

    // Marketplace Search & Category Filters
    document.getElementById("market-search").addEventListener("input", filterMarketplace);
    document.querySelectorAll(".filter-pill").forEach(pill => {
        pill.addEventListener("click", () => {
            document.querySelectorAll(".filter-pill").forEach(p => p.classList.remove("active"));
            pill.classList.add("active");
            filterMarketplace();
        });
    });

    // Add Crop Form Submit
    document.getElementById("add-crop-form").addEventListener("submit", handleAddCropSubmit);

    // AI Scanner - Demo Leaf Clicks
    document.querySelectorAll(".demo-leaf-card").forEach(card => {
        card.addEventListener("click", () => {
            const diseaseKey = card.getAttribute("data-disease");
            const demoImgUrl = card.querySelector(".demo-leaf-img").style.backgroundImage.slice(5, -2);
            triggerDiagnosticScan(diseaseKey, demoImgUrl);
        });
    });

    // AI Scanner - Image File Upload Selection
    const uploadZone = document.getElementById("upload-zone");
    const fileInput = document.getElementById("leaf-image-upload");
    
    uploadZone.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", (e) => {
        if (e.target.files.length > 0) {
            const file = e.target.files[0];
            const fileUrl = URL.createObjectURL(file);
            // Simulate random disease selection for uploaded custom images
            const keys = ['tomato_early_blight', 'rice_blast', 'corn_rust', 'healthy_wheat'];
            const randomKey = keys[Math.floor(Math.random() * keys.length)];
            triggerDiagnosticScan(randomKey, fileUrl);
        }
    });

    // Smart Irrigation Controller Button
    document.getElementById("motor-toggle-btn").addEventListener("click", toggleIrrigationMotor);
    document.getElementById("quick-toggle-motor").addEventListener("click", toggleIrrigationMotor);

    // Smart Irrigation Auto Mode Checkbox
    const autoCheckbox = document.getElementById("auto-mode-checkbox");
    const sliderContainer = document.getElementById("moisture-threshold-container");
    const slider = document.getElementById("moisture-threshold-slider");
    
    autoCheckbox.addEventListener("change", (e) => {
        state.irrigationAuto = e.target.checked;
        if (state.irrigationAuto) {
            sliderContainer.classList.remove("disabled");
            slider.disabled = false;
            logConsole("Smart AI Auto-mode initialized. Monitoring moisture sensors...");
        } else {
            sliderContainer.classList.add("disabled");
            slider.disabled = true;
            logConsole("Auto-mode disabled. Switched to manual controls.");
        }
    });

    // Moisture slider change
    slider.addEventListener("input", (e) => {
        state.irrigationThreshold = parseInt(e.target.value);
        document.getElementById("moisture-slider-val").textContent = state.irrigationThreshold + "%";
    });

    // Irrigation Timer selection buttons
    document.querySelectorAll(".timer-select-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".timer-select-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            state.irrigationTimer = parseInt(btn.getAttribute("data-minutes"));
            logConsole(`Safety timer updated to ${state.irrigationTimer > 0 ? state.irrigationTimer + ' minutes' : 'disabled'}.`);
        });
    });

    // Clear pump logs
    document.getElementById("clear-pump-logs").addEventListener("click", () => {
        const consoleBox = document.getElementById("irrigation-console");
        consoleBox.innerHTML = '<div class="console-row"><span class="console-row-time">['+new Date().toLocaleTimeString()+']</span> <span class="console-row-msg">Console logs cleared.</span></div>';
    });

    // Forum - Open new topic modal
    document.getElementById("open-new-post-modal").addEventListener("click", () => {
        document.getElementById("forum-post-modal").classList.add("active");
    });
    // Close forum modal
    document.getElementById("close-forum-modal").addEventListener("click", () => {
        document.getElementById("forum-post-modal").classList.remove("active");
    });

    // Forum - Create Post Form Submit
    document.getElementById("forum-post-form").addEventListener("submit", handleCreatePostSubmit);

    // Forum Filter tabs
    document.querySelectorAll(".forum-filter-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".forum-filter-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            renderForum(btn.getAttribute("data-forum-tag"));
        });
    });

    // Forum hashtag link clicks
    document.body.addEventListener("click", (e) => {
        if (e.target.classList.contains("forum-tag-link")) {
            e.preventDefault();
            const tag = e.target.getAttribute("data-tag");
            // Highlight matching filter button
            document.querySelectorAll(".forum-filter-btn").forEach(b => {
                if (b.getAttribute("data-forum-tag") === tag) {
                    b.click();
                }
            });
        }
    });

    // Educational Guide Modal Reading clicks
    document.body.addEventListener("click", (e) => {
        if (e.target.classList.contains("read-article-btn")) {
            const articleId = e.target.getAttribute("data-guide-id");
            openArticleModal(articleId);
        }
    });

    // Close article modal
    document.getElementById("close-article-modal").addEventListener("click", () => {
        document.getElementById("article-modal").classList.remove("active");
    });

    // Checkout modal elements
    document.getElementById("close-checkout-modal").addEventListener("click", () => {
        document.getElementById("checkout-modal").classList.remove("active");
    });
    document.getElementById("chk-input-qty").addEventListener("input", (e) => {
        updateCheckoutCalculations(parseInt(e.target.value));
    });
    document.getElementById("checkout-form").addEventListener("submit", handleCheckoutSubmit);

    // Success Modal Close
    document.getElementById("close-success-btn").addEventListener("click", () => {
        document.getElementById("success-modal").classList.remove("active");
    });
});

// --- CORE UTILITY FUNCTIONS ---

// Tab Switch Routing
function switchTab(tabId) {
    // Remove active state on sidebar
    document.querySelectorAll(".nav-item").forEach(item => {
        item.classList.remove("active");
        if (item.getAttribute("data-tab") === tabId) {
            item.classList.add("active");
        }
    });

    // Hide all tab sections
    document.querySelectorAll(".tab-section").forEach(sec => {
        sec.classList.remove("active");
    });

    // Show target tab section
    const targetSection = document.getElementById(`${tabId}-tab`);
    if (targetSection) {
        targetSection.classList.add("active");
    }
}

// Global console logger
function logConsole(message) {
    const consoleBox = document.getElementById("irrigation-console");
    if (!consoleBox) return;

    const timeString = new Date().toLocaleTimeString();
    const row = document.createElement("div");
    row.className = "console-row";
    row.innerHTML = `<span class="console-row-time">[${timeString}]</span> <span class="console-row-msg">${message}</span>`;
    
    consoleBox.appendChild(row);
    consoleBox.scrollTop = consoleBox.scrollHeight;
}

// --- TELEMETRY & SENSOR MOTOR SIMULATION ---

function initSensors() {
    // 1. Degradation of soil moisture slowly over time when motor is off
    state.sensorDegradeIntervalId = setInterval(() => {
        if (!state.isMotorOn) {
            // Decrease soil moisture by 1% randomly
            if (state.soilMoisture > 15 && Math.random() > 0.6) {
                state.soilMoisture--;
                updateTelemetryDisplay();
                
                // Smart auto-trigger checker
                if (state.irrigationAuto && state.soilMoisture <= state.irrigationThreshold) {
                    startIrrigationMotor("Auto-Mode: Moisture fell below threshold");
                }
            }
        }
    }, 8000);
}

function updateTelemetryDisplay() {
    // 1. Soil moisture updates
    const moistureValue = document.getElementById("tel-moisture");
    const moistureBar = document.getElementById("tel-moisture-bar");
    const moistureStatus = document.getElementById("tel-moisture-status");
    const dashMoisture = document.getElementById("dash-moisture");
    const dashMoistureStatus = document.getElementById("dash-moisture-status");

    if (moistureValue) moistureValue.textContent = `${state.soilMoisture}%`;
    if (dashMoisture) dashMoisture.textContent = `${state.soilMoisture}%`;
    
    if (moistureBar) moistureBar.style.width = `${state.soilMoisture}%`;

    // Status classes
    let statusText = "";
    let statusClass = "";
    if (state.soilMoisture < 40) {
        statusText = "Critical dry soil! Water immediately.";
        statusClass = "status-warning";
        if (moistureStatus) moistureStatus.className = "tel-subtext font-orange";
    } else if (state.soilMoisture < 55) {
        statusText = "Below optimum levels (needs watering soon)";
        statusClass = "status-warning";
        if (moistureStatus) moistureStatus.className = "tel-subtext font-yellow";
    } else {
        statusText = "Moisture level optimal";
        statusClass = "status-success";
        if (moistureStatus) moistureStatus.className = "tel-subtext font-green";
    }

    if (moistureStatus) moistureStatus.textContent = statusText;
    if (dashMoistureStatus) {
        dashMoistureStatus.textContent = statusText;
        dashMoistureStatus.className = `card-status ${statusClass}`;
    }
}

function startIrrigationMotor(triggerMsg) {
    if (state.isMotorOn) return;
    
    state.isMotorOn = true;
    logConsole(`Motor turned ON via [${triggerMsg}]`);
    
    // UI changes on Irrigation page
    const toggleBtn = document.getElementById("motor-toggle-btn");
    const btnText = document.getElementById("motor-btn-text");
    const lightRing = document.getElementById("motor-light-ring");
    const textBanner = document.getElementById("motor-text-banner");
    const flowPipe = document.getElementById("pipe-water");
    
    if (toggleBtn) toggleBtn.classList.add("running");
    if (btnText) btnText.textContent = "TURN OFF";
    if (lightRing) {
        lightRing.className = "motor-indicator-ring running";
    }
    if (textBanner) textBanner.textContent = "PUMP RUNNING (12.5 L/MIN)";
    if (flowPipe) flowPipe.classList.add("active");

    // UI changes on Dashboard quick controls
    const quickToggle = document.getElementById("quick-toggle-motor");
    const dashMotorState = document.getElementById("dash-motor-state");
    const dashMotorIcon = document.getElementById("dash-motor-icon");
    if (quickToggle) quickToggle.textContent = "Toggle OFF";
    if (dashMotorState) dashMotorState.textContent = "RUNNING (ON)";
    if (dashMotorIcon) dashMotorIcon.classList.add("running");

    // Telemetry updates
    document.getElementById("tel-flow").textContent = "12.5 L/min";
    document.getElementById("tel-flow-status").textContent = "Pump pumping normally • 2.4 kW Power Draw";

    // Set motor intervals
    state.motorRuntime = 0;
    
    // Motor time accumulator (every 1 sec represents 1 minute of run)
    state.motorIntervalId = setInterval(() => {
        state.motorRuntime++;
        // Update logs on dashboard
        if (state.motorRuntime % 5 === 0) {
            logConsole(`Pump running normally. Total time: ${state.motorRuntime} mins.`);
        }
        
        // Safety timer auto shut-off check
        if (state.irrigationTimer > 0 && state.motorRuntime >= state.irrigationTimer) {
            stopIrrigationMotor("Safety Shutoff Timer Expired");
        }
    }, 1000);

    // Moisture increases while motor is on (adds 2% moisture every 1.5 seconds)
    state.moistureIntervalId = setInterval(() => {
        if (state.soilMoisture < 85) {
            state.soilMoisture += 2;
            updateTelemetryDisplay();
            
            // Auto-stop threshold check at 65% soil moisture
            if (state.soilMoisture >= 65) {
                stopIrrigationMotor("AI Automation: Target moisture (65%) achieved");
            }
        }
    }, 1500);

    // Log update on dashboard timeline list
    appendDashboardLog(`Smart Irrigation: Motor switched ON (${triggerMsg})`);
}

function stopIrrigationMotor(triggerMsg) {
    if (!state.isMotorOn) return;

    state.isMotorOn = false;
    logConsole(`Motor turned OFF via [${triggerMsg}] (Total Run: ${state.motorRuntime} mins)`);
    
    // Clear intervals
    clearInterval(state.motorIntervalId);
    clearInterval(state.moistureIntervalId);

    // UI changes on Irrigation page
    const toggleBtn = document.getElementById("motor-toggle-btn");
    const btnText = document.getElementById("motor-btn-text");
    const lightRing = document.getElementById("motor-light-ring");
    const textBanner = document.getElementById("motor-text-banner");
    const flowPipe = document.getElementById("pipe-water");
    
    if (toggleBtn) toggleBtn.classList.remove("running");
    if (btnText) btnText.textContent = "TURN ON";
    if (lightRing) {
        lightRing.className = "motor-indicator-ring offline";
    }
    if (textBanner) textBanner.textContent = "PUMP DISCONNECTED (STANDBY)";
    if (flowPipe) flowPipe.classList.remove("active");

    // UI changes on Dashboard quick controls
    const quickToggle = document.getElementById("quick-toggle-motor");
    const dashMotorState = document.getElementById("dash-motor-state");
    const dashMotorIcon = document.getElementById("dash-motor-icon");
    if (quickToggle) quickToggle.textContent = "Toggle ON";
    if (dashMotorState) dashMotorState.textContent = "STANDBY (OFF)";
    if (dashMotorIcon) dashMotorIcon.classList.remove("running");

    // Telemetry updates
    document.getElementById("tel-flow").textContent = "0 L/min";
    document.getElementById("tel-flow-status").textContent = "No active water discharge";

    // Add water usage quantity
    const totalUsageElement = document.getElementById("tel-usage");
    if (totalUsageElement) {
        const litersLapsed = state.motorRuntime * 12; // 12 Liters per minute
        const currentLiters = parseInt(totalUsageElement.textContent);
        totalUsageElement.textContent = `${currentLiters + litersLapsed} Liters`;
    }

    // Log update on dashboard timeline list
    appendDashboardLog(`Smart Irrigation: Motor switched OFF (${triggerMsg})`);
}

function toggleIrrigationMotor() {
    if (state.isMotorOn) {
        stopIrrigationMotor("User Manual Override");
    } else {
        startIrrigationMotor("User Manual Override");
    }
}

// --- DIRECT MARKETPLACE ACTIONS ---

function renderMarket() {
    const productGrid = document.getElementById("market-product-grid");
    if (!productGrid) return;
    productGrid.innerHTML = "";

    state.marketItems.forEach(item => {
        // Find Unsplash banner mapping
        let imgUrl = "";
        switch (item.image) {
            case "tomatoes":
                imgUrl = "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=400";
                break;
            case "wheat":
                imgUrl = "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400";
                break;
            case "apples":
                imgUrl = "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=400";
                break;
            case "potatoes":
                imgUrl = "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=400";
                break;
            default:
                imgUrl = "https://images.unsplash.com/photo-1464226184884-fa280b87c3a9?auto=format&fit=crop&q=80&w=400";
        }

        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            <div class="product-banner" style="background-image: url('${imgUrl}')">
                <span class="product-tag">${item.category}</span>
            </div>
            <div class="product-body">
                <h4 class="product-title">${item.title}</h4>
                <div class="product-seller"><i class="fa-solid fa-user-circle"></i> Farmer: ${item.seller}</div>
                <p class="product-meta-rows">
                    <span>Stock: <strong>${item.quantity} kg</strong></span>
                    <span>Location: <strong>${item.location}</strong></span>
                </p>
                <div class="product-footer">
                    <div class="product-price-box">
                        <span class="price-tag">₹${item.price}</span>
                        <span class="price-unit">per kg</span>
                    </div>
                    <button class="btn btn-primary btn-sm" onclick="openCheckoutModal(${item.id})">Buy Now</button>
                </div>
            </div>
        `;
        productGrid.appendChild(card);
    });

    // Render Seller Listings Table
    renderSellerTable();
}

function renderSellerTable() {
    const sellerTableRows = document.getElementById("seller-listings-rows");
    if (!sellerTableRows) return;
    sellerTableRows.innerHTML = "";

    state.farmerListings.forEach(item => {
        let imgUrl = "";
        switch (item.image) {
            case "tomatoes": imgUrl = "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=100"; break;
            case "wheat": imgUrl = "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=100"; break;
            case "apples": imgUrl = "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&q=80&w=100"; break;
            case "potatoes": imgUrl = "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&q=80&w=100"; break;
        }

        const tr = document.createElement("tr");
        const statusBadge = item.status === 'Active' ? '<span class="badge badge-active">Active Listing</span>' : '<span class="badge badge-sold">Crop Sold</span>';
        
        tr.innerHTML = `
            <td><div class="table-crop-thumb" style="background-image: url('${imgUrl}')"></div></td>
            <td><strong>${item.title}</strong></td>
            <td>₹${item.price} / kg</td>
            <td>${item.quantity} kg</td>
            <td>${item.location}</td>
            <td>${item.date}</td>
            <td>${statusBadge}</td>
            <td>
                ${item.status === 'Active' ? 
                `<button class="btn btn-outline btn-sm font-green" onclick="markCropAsSold(${item.id})">Mark Sold</button>` : 
                `<span class="font-muted">Completed</span>`}
            </td>
        `;
        sellerTableRows.appendChild(tr);
    });
}

function filterMarketplace() {
    const query = document.getElementById("market-search").value.toLowerCase();
    const activeCategory = document.querySelector(".filter-pill.active").getAttribute("data-category");

    const cards = document.querySelectorAll(".product-card");
    state.marketItems.forEach((item, index) => {
        const card = cards[index];
        if (!card) return;

        const matchesQuery = item.title.toLowerCase().includes(query) || item.desc.toLowerCase().includes(query);
        const matchesCategory = activeCategory === "all" || item.category === activeCategory;

        if (matchesQuery && matchesCategory) {
            card.style.display = "flex";
        } else {
            card.style.display = "none";
        }
    });
}

function handleAddCropSubmit(e) {
    e.preventDefault();

    const name = document.getElementById("crop-name").value;
    const category = document.getElementById("crop-category").value;
    const price = parseInt(document.getElementById("crop-price").value);
    const qty = parseInt(document.getElementById("crop-qty").value);
    const location = document.getElementById("crop-location").value;
    const imageKey = document.getElementById("crop-img-url").value;
    const desc = document.getElementById("crop-desc").value;

    const newItem = {
        id: state.marketItems.length + 1,
        title: name,
        category: category,
        price: price,
        quantity: qty,
        location: location,
        desc: desc,
        seller: 'Ramesh Patel (You)',
        image: imageKey
    };

    // Add to marketplace lists
    state.marketItems.unshift(newItem);
    state.farmerListings.unshift({
        id: newItem.id,
        title: newItem.title,
        price: newItem.price,
        quantity: newItem.quantity,
        location: newItem.location,
        date: new Date().toISOString().split('T')[0],
        status: 'Active',
        image: newItem.image
    });

    // Reset Form & Switch View
    document.getElementById("add-crop-form").reset();
    renderMarket();

    // Show Success Modal
    showSuccessModal("Listing Published!", "Your crop listing has been uploaded to the marketplace directly. Local buyers can now place purchase orders.");
    
    // Add activity log
    appendDashboardLog(`Marketplace: Listed crop "${newItem.title}" at ₹${newItem.price}/kg`);
    
    // Switch to browse pane
    document.querySelector("[data-market-pane='browse']").click();
}

function markCropAsSold(listingId) {
    const listing = state.farmerListings.find(l => l.id === listingId);
    if (listing) {
        listing.status = 'Sold';
        
        // Also remove from browse market list
        state.marketItems = state.marketItems.filter(item => item.id !== listingId);
        
        renderMarket();
        showSuccessModal("Crop Marked Sold!", "Congratulations on your harvest sale! The revenue logs have updated.");
        appendDashboardLog(`Marketplace: Sold listing "${listing.title}" of ${listing.quantity}kg`);
    }
}

// Order checkout modals
function openCheckoutModal(cropId) {
    const crop = state.marketItems.find(item => item.id === cropId);
    if (!crop) return;

    state.activeCheckoutCrop = crop;

    document.getElementById("chk-farmer-name").textContent = crop.seller;
    document.getElementById("chk-crop-title").textContent = crop.title;
    document.getElementById("chk-crop-rate").textContent = `₹${crop.price} / kg`;
    
    // Initial quantity set to 50
    document.getElementById("chk-input-qty").value = 50;
    updateCheckoutCalculations(50);

    document.getElementById("checkout-modal").classList.add("active");
}

function updateCheckoutCalculations(quantity) {
    if (!state.activeCheckoutCrop || isNaN(quantity) || quantity < 1) return;

    const rate = state.activeCheckoutCrop.price;
    const productPrice = rate * quantity;
    const logistics = 150; // flat direct shipping link cost
    const total = productPrice + logistics;

    document.getElementById("chk-total-price").textContent = `₹${productPrice.toLocaleString()}`;
    document.getElementById("chk-grand-total").textContent = `₹${total.toLocaleString()}`;
}

function handleCheckoutSubmit(e) {
    e.preventDefault();

    const buyerName = document.getElementById("buyer-name").value;
    const quantity = document.getElementById("chk-input-qty").value;

    // Simulate stock deduction
    if (state.activeCheckoutCrop) {
        state.activeCheckoutCrop.quantity -= quantity;
        if (state.activeCheckoutCrop.quantity <= 0) {
            // Remove completely
            state.marketItems = state.marketItems.filter(item => item.id !== state.activeCheckoutCrop.id);
        }
    }

    // Close checkout
    document.getElementById("checkout-modal").classList.remove("active");
    document.getElementById("checkout-form").reset();

    // Show Success Modal
    showSuccessModal("Direct Order Created!", `Namaste ${buyerName}, your direct purchase order of ${quantity}kg has been placed. Payment link sent directly to farmer.`);
    
    // Log timeline
    appendDashboardLog(`Marketplace: Direct order placed for ${quantity}kg of ${state.activeCheckoutCrop.title}`);

    renderMarket();
}

// --- AI LEAF PLANT SCANNER ENGINE ---

function triggerDiagnosticScan(diseaseKey, leafImgUrl) {
    const resultEmpty = document.getElementById("result-empty");
    const resultData = document.getElementById("result-data");
    const scanOverlay = document.getElementById("scan-overlay");
    const previewImg = document.getElementById("scan-preview-img");
    const scanPct = document.getElementById("scan-pct");

    // Reset layout states
    resultData.style.display = "none";
    resultEmpty.style.display = "flex";
    
    // Load preview image
    previewImg.src = leafImgUrl;
    scanOverlay.style.display = "flex";

    // Progress loading simulation
    let pct = 0;
    const timer = setInterval(() => {
        pct += 5;
        scanPct.textContent = `${pct}%`;
        
        if (pct >= 100) {
            clearInterval(timer);
            // Hide overlay
            scanOverlay.style.display = "none";
            // Populate data
            populateDiagnosticReport(diseaseKey);
        }
    }, 120);
}

function populateDiagnosticReport(diseaseKey) {
    const report = diagnosticDatabase[diseaseKey];
    if (!report) return;

    const resultEmpty = document.getElementById("result-empty");
    const resultData = document.getElementById("result-data");

    resultEmpty.style.display = "none";
    resultData.style.display = "block";

    // Diagnostic badge coloring
    const badge = document.getElementById("diag-severity");
    badge.textContent = `${report.severity} Severity`;
    badge.className = `diagnostic-badge ${report.severity}`;

    document.getElementById("diag-crop-name").textContent = report.crop;
    document.getElementById("diag-disease-name").textContent = report.disease;
    document.getElementById("diag-confidence").textContent = report.confidence;
    document.getElementById("diag-description").textContent = report.description;
    document.getElementById("diag-organic-treatment").textContent = report.organic;
    document.getElementById("diag-chemical").textContent = report.chemical;
    document.querySelector(".chem-dosage").textContent = report.dosage;

    // Prevention list builder
    const preventionList = document.getElementById("diag-prevention-tips");
    preventionList.innerHTML = "";
    report.prevention.forEach(tip => {
        const li = document.createElement("li");
        li.textContent = tip;
        preventionList.appendChild(li);
    });

    // Add activity log
    appendDashboardLog(`AI Scanner: Diagnosed ${report.disease} (${report.confidence} match)`);
}

function resetScanner() {
    document.getElementById("result-data").style.display = "none";
    document.getElementById("result-empty").style.display = "flex";
    document.getElementById("leaf-image-upload").value = "";
}

// --- FARMER COMMUNITY FORUM ---

function renderForum(filterTag = 'all') {
    const forumList = document.getElementById("forum-threads-list");
    if (!forumList) return;
    forumList.innerHTML = "";

    state.forumPosts.forEach(post => {
        if (filterTag !== 'all' && post.tag !== filterTag) return;

        const card = document.createElement("div");
        card.className = "forum-post-card";
        
        // Render comments
        let commentsHtml = "";
        if (post.comments.length > 0) {
            commentsHtml = `<div class="comments-thread-box">
                <div class="comments-list">
                    ${post.comments.map(c => `
                        <div class="comment-item">
                            <div class="comment-user">${c.user}</div>
                            <div class="comment-text">${c.text}</div>
                        </div>
                    `).join('')}
                </div>
            </div>`;
        }

        card.innerHTML = `
            <div class="post-header">
                <div class="post-user-info">
                    <img src="${post.avatar}" alt="${post.author}" class="post-user-avatar">
                    <div class="post-user-details">
                        <h5>${post.author}</h5>
                        <span class="post-meta-details">${post.time} • Local Farm</span>
                    </div>
                </div>
                <span class="post-tag-badge">#${post.tag}</span>
            </div>
            <div class="post-content">
                <h4>${post.title}</h4>
                <p>${post.body}</p>
            </div>
            <div class="post-actions">
                <button class="post-action-btn ${post.liked ? 'active' : ''}" onclick="toggleUpvote(${post.id})">
                    <i class="fa-solid fa-circle-arrow-up"></i> Upvote (${post.upvotes})
                </button>
                <button class="post-action-btn" onclick="toggleCommentBox(${post.id})">
                    <i class="fa-solid fa-comment-dots"></i> Comment (${post.comments.length})
                </button>
            </div>
            
            ${commentsHtml}

            <!-- Comment Input Box (Hidden initially, triggered dynamic) -->
            <div class="comment-input-row" id="comment-input-row-${post.id}" style="display:none; margin-top: 10px;">
                <input type="text" id="comment-field-${post.id}" placeholder="Type your advice / comment here...">
                <button class="btn btn-secondary btn-sm" onclick="submitComment(${post.id})">Post</button>
            </div>
        `;
        forumList.appendChild(card);
    });
}

function toggleUpvote(postId) {
    const post = state.forumPosts.find(p => p.id === postId);
    if (post) {
        if (post.liked) {
            post.upvotes--;
            post.liked = false;
        } else {
            post.upvotes++;
            post.liked = true;
        }
        renderForum(document.querySelector(".forum-filter-btn.active").getAttribute("data-forum-tag"));
    }
}

function toggleCommentBox(postId) {
    const row = document.getElementById(`comment-input-row-${postId}`);
    if (row) {
        row.style.display = row.style.display === "none" ? "flex" : "none";
    }
}

function submitComment(postId) {
    const input = document.getElementById(`comment-field-${postId}`);
    if (!input || !input.value.trim()) return;

    const post = state.forumPosts.find(p => p.id === postId);
    if (post) {
        post.comments.push({
            user: 'Ramesh Patel (You)',
            text: input.value.trim()
        });
        input.value = "";
        renderForum(document.querySelector(".forum-filter-btn.active").getAttribute("data-forum-tag"));
        appendDashboardLog(`Forum: Responded to discussion "${post.title.substring(0, 30)}..."`);
    }
}

function handleCreatePostSubmit(e) {
    e.preventDefault();

    const title = document.getElementById("post-title").value;
    const tag = document.getElementById("post-tag").value;
    const body = document.getElementById("post-body").value;

    const newPost = {
        id: state.forumPosts.length + 1,
        author: 'Ramesh Patel (You)',
        avatar: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=120',
        time: 'Just now',
        tag: tag,
        title: title,
        body: body,
        upvotes: 1,
        liked: true,
        comments: []
    };

    state.forumPosts.unshift(newPost);
    
    // Close Modal
    document.getElementById("forum-post-modal").classList.remove("active");
    document.getElementById("forum-post-form").reset();

    // Re-render
    renderForum();
    showSuccessModal("Question Published!", "Your question has been broadcasting to the farmer hub feed. Verified agronomists will receive alerts.");
    appendDashboardLog(`Forum: Created new discussion topic "${title.substring(0, 30)}..."`);
}

// --- ACTION CHECKLIST & GUIDES ---

function renderTasks() {
    const taskContainer = document.getElementById("calendar-tasks-list");
    if (!taskContainer) return;
    taskContainer.innerHTML = "";

    state.tasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "calendar-task-item";
        
        const priorityClass = task.priority === 'High' ? 'priority-high' : 'priority-med';
        const checkClass = task.done ? 'checked' : '';
        const detailsClass = task.done ? 'completed' : '';

        item.innerHTML = `
            <div class="task-meta-left">
                <div class="custom-chk ${checkClass}" onclick="toggleTaskDone(${task.id})">
                    ${task.done ? '<i class="fa-solid fa-check"></i>' : ''}
                </div>
                <div class="task-details ${detailsClass}">
                    <h5>${task.text}</h5>
                    <p>${task.category} • ${task.date}</p>
                </div>
            </div>
            <span class="task-priority-badge ${priorityClass}">${task.priority} Priority</span>
        `;
        taskContainer.appendChild(item);
    });
}

function toggleTaskDone(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (task) {
        task.done = !task.done;
        renderTasks();
        
        if (task.done) {
            appendDashboardLog(`Schedule: Completed task "${task.text}"`);
        }
    }
}

// Educational Articles Modals
function openArticleModal(articleId) {
    const article = articleDatabase[articleId];
    if (!article) return;

    document.getElementById("article-tag").textContent = article.tag;
    document.getElementById("article-title").textContent = article.title;
    document.getElementById("article-meta").textContent = article.meta;
    document.getElementById("article-banner").style.backgroundImage = `url('${article.image}')`;
    document.getElementById("article-body").innerHTML = article.body;

    document.getElementById("article-modal").classList.add("active");
}

// --- MAIN GENERAL DASHBOARD ACTIONS ---

function renderDashboard() {
    // 1. In-memory dashboard log list rendering
    const logContainer = document.getElementById("dash-log-list");
    if (!logContainer) return;
    logContainer.innerHTML = "";

    state.motorLog.forEach(log => {
        const li = document.createElement("li");
        li.innerHTML = `
            <span class="log-time">${log.time.substring(0, 5)}</span>
            <span class="log-desc">${log.msg}</span>
        `;
        logContainer.appendChild(li);
    });
}

function appendDashboardLog(message) {
    const timeString = new Date().toLocaleTimeString();
    
    // Add to state
    state.motorLog.unshift({
        time: timeString,
        msg: message
    });

    // Limit to 6 entries
    if (state.motorLog.length > 8) {
        state.motorLog.pop();
    }

    renderDashboard();
}

// Global Custom Success Prompt Modal helper
function showSuccessModal(title, description) {
    document.getElementById("success-modal-title").textContent = title;
    document.getElementById("success-modal-desc").textContent = description;
    document.getElementById("success-modal").classList.add("active");
}