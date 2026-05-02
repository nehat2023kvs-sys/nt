// DOM Elements
const dashboard = document.getElementById('dashboard');
const simulationContainer = document.getElementById('simulation-container');
const backBtn = document.getElementById('back-btn');
const simCards = document.querySelectorAll('.sim-card');

// Simulation Registry
const simulations = {
    'stomata': renderStomata,
    'breathing-rate': renderBreathingRate,
    'digestive': renderDigestive,
    'blood-flow': renderBloodFlow,
    'iodine-test': renderIodineTest,
    'co2-test': renderCO2Test,
    'respiration-chart': renderRespirationChart
};

// Event Listeners
simCards.forEach(card => {
    card.addEventListener('click', () => {
        const simId = card.getAttribute('data-sim');
        openSimulation(simId);
    });
});

backBtn.addEventListener('click', () => {
    closeSimulation();
});

// View Management
function openSimulation(simId) {
    dashboard.classList.remove('active');
    simulationContainer.classList.add('active');
    backBtn.classList.remove('hidden');
    
    // Clear previous content
    simulationContainer.innerHTML = '';
    
    // Render new content
    if (simulations[simId]) {
        simulations[simId](simulationContainer);
    } else {
        simulationContainer.innerHTML = `<div class="sim-wrapper"><div class="sim-header"><h2>Coming Soon</h2><p>This simulation is under construction.</p></div></div>`;
    }
}

function closeSimulation() {
    simulationContainer.classList.remove('active');
    dashboard.classList.add('active');
    backBtn.classList.add('hidden');
    simulationContainer.innerHTML = ''; // Cleanup memory/intervals if any are global
}

// ---------------------------------------------------------
// Simulation Render Functions
// ---------------------------------------------------------

function renderStomata(container) {
    container.innerHTML = `
        <div class="sim-wrapper">
            <div class="sim-header">
                <h2>Stomata Observation</h2>
                <p>Adjust the water level to observe how guard cells control the stomatal pore.</p>
            </div>
            <div class="sim-content stomata-sim">
                <div class="microscope-view">
                    <div class="stomata-container">
                        <div class="guard-cell left"></div>
                        <div class="pore"></div>
                        <div class="guard-cell right"></div>
                    </div>
                </div>
            </div>
            <div class="sim-controls">
                <div class="slider-container">
                    <label for="water-level">Water Level (Turgor Pressure): <span id="water-val">0%</span></label>
                    <input type="range" id="water-level" min="0" max="100" value="0">
                </div>
            </div>
        </div>
    `;
    
    // Stomata Logic
    const slider = document.getElementById('water-level');
    const valDisplay = document.getElementById('water-val');
    const leftCell = container.querySelector('.guard-cell.left');
    const rightCell = container.querySelector('.guard-cell.right');
    const pore = container.querySelector('.pore');

    slider.addEventListener('input', (e) => {
        const val = e.target.value;
        valDisplay.textContent = val + '%';
        
        // Map 0-100 to transform values
        // max translate = 15px, max scaleY = 1.1, max pore width = 40px
        const translateLeft = -(val / 100) * 15;
        const translateRight = (val / 100) * 15;
        const scale = 1 + (val / 100) * 0.1;
        const poreWidth = (val / 100) * 40;
        
        // Adjust border radius to show curving
        const curve1 = 100;
        const curve2 = 20 + (val / 100) * 20; // 20 to 40
        
        leftCell.style.transform = `translateX(${translateLeft}px) scaleY(${scale})`;
        leftCell.style.borderRadius = `${curve1}px ${curve2}px ${curve2}px ${curve1}px`;
        
        rightCell.style.transform = `translateX(${translateRight}px) scaleY(${scale})`;
        rightCell.style.borderRadius = `${curve2}px ${curve1}px ${curve1}px ${curve2}px`;
        
        pore.style.width = `${poreWidth}px`;
        
        // Change color slightly to indicate turgidity
        if(val > 50) {
            valDisplay.style.color = 'var(--accent-cyan)';
        } else {
            valDisplay.style.color = 'var(--text-main)';
        }
    });
}

function renderBreathingRate(container) {
    container.innerHTML = `
        <div class="sim-wrapper">
            <div class="sim-header">
                <h2>Breathing Rate: Aquatic vs Terrestrial</h2>
                <p>Observe the difference in breathing rates between an aquatic organism and a terrestrial organism.</p>
            </div>
            <div class="sim-content breathing-sim">
                <div class="comparison-container">
                    <!-- Fish -->
                    <div class="organism-card">
                        <h3>Aquatic (Fish)</h3>
                        <div class="animation-box">
                            <span class="fish-anim" id="fish-icon">🐟</span>
                        </div>
                    </div>
                    
                    <!-- Human -->
                    <div class="organism-card">
                        <h3>Terrestrial (Human)</h3>
                        <div class="animation-box">
                            <div class="lungs-container" id="human-lungs">
                                <div class="lung left"></div>
                                <div class="lung right"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div id="breathing-conclusion" class="hidden" style="margin-top: 1rem; padding: 1.5rem; background: rgba(16, 185, 129, 0.2); border: 1px solid var(--accent-green); border-radius: 8px; text-align: center;">
                    <h3 style="color: var(--accent-green); margin-bottom: 0.5rem;">Observation Conclusion</h3>
                    <p>Since the amount of dissolved oxygen in water is fairly low compared to the amount of oxygen in the air, the rate of breathing in <strong>aquatic organisms is much faster</strong> than that seen in terrestrial organisms.</p>
                </div>
            </div>
            <div class="sim-controls">
                <button class="primary-btn" id="start-test-btn" style="background: linear-gradient(45deg, var(--accent-purple), var(--accent-pink))">Start Observation</button>
            </div>
        </div>
    `;

    const startBtn = document.getElementById('start-test-btn');
    const fishIcon = document.getElementById('fish-icon');
    const humanLungs = document.getElementById('human-lungs');
    const conclusion = document.getElementById('breathing-conclusion');

    let isRunning = false;
    let fishInterval, humanInterval;

    startBtn.addEventListener('click', () => {
        if (isRunning) {
            // Stop
            clearInterval(fishInterval);
            clearInterval(humanInterval);
            fishIcon.classList.remove('breathe');
            humanLungs.classList.remove('inhale');
            startBtn.textContent = 'Start Observation';
            conclusion.classList.add('hidden');
            isRunning = false;
        } else {
            // Start
            isRunning = true;
            startBtn.textContent = 'Stop Observation';
            
            // Show conclusion automatically after 3 seconds of observation
            setTimeout(() => {
                if(isRunning) conclusion.classList.remove('hidden');
            }, 3000);

            // Fish Animation (approx 80-100 times per minute -> ~700ms cycle)
            fishInterval = setInterval(() => {
                fishIcon.classList.add('breathe');
                setTimeout(() => fishIcon.classList.remove('breathe'), 200);
            }, 700);

            // Human Animation (approx 15 times per minute -> ~4000ms cycle)
            humanInterval = setInterval(() => {
                humanLungs.classList.add('inhale');
                setTimeout(() => humanLungs.classList.remove('inhale'), 1500);
            }, 4000);
        }
    });
}

function renderDigestive(container) {
    const organs = [
        { id: 'mouth', name: 'Mouth' },
        { id: 'oesophagus', name: 'Oesophagus' },
        { id: 'stomach', name: 'Stomach' },
        { id: 'liver', name: 'Liver' },
        { id: 'pancreas', name: 'Pancreas' },
        { id: 'small-intestine', name: 'Small Intestine' },
        { id: 'large-intestine', name: 'Large Intestine' }
    ];

    // Shuffle labels for the challenge
    const shuffledOrgans = [...organs].sort(() => Math.random() - 0.5);

    container.innerHTML = `
        <div class="sim-wrapper">
            <div class="sim-header">
                <h2>Digestive System Labeling</h2>
                <p>Drag the labels on the left and drop them onto the correct organs on the diagram.</p>
            </div>
            <div class="sim-content digestive-sim">
                <div class="labels-container" id="labels-container">
                    ${shuffledOrgans.map(organ => `<div class="draggable-label" draggable="true" id="label-${organ.id}" data-id="${organ.id}">${organ.name}</div>`).join('')}
                </div>
                <div class="diagram-container">
                    ${organs.map(organ => `
                        <div class="organ-zone" id="zone-${organ.id}" data-target="${organ.id}">
                            <div class="drop-target"></div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;

    // Drag and Drop Logic
    const draggables = document.querySelectorAll('.draggable-label');
    const dropZones = document.querySelectorAll('.organ-zone');

    draggables.forEach(draggable => {
        draggable.addEventListener('dragstart', () => {
            draggable.classList.add('dragging');
        });

        draggable.addEventListener('dragend', () => {
            draggable.classList.remove('dragging');
        });
    });

    dropZones.forEach(zone => {
        zone.addEventListener('dragover', e => {
            e.preventDefault();
            zone.classList.add('drag-over');
        });

        zone.addEventListener('dragleave', () => {
            zone.classList.remove('drag-over');
        });

        zone.addEventListener('drop', e => {
            e.preventDefault();
            zone.classList.remove('drag-over');
            
            const draggable = document.querySelector('.dragging');
            if (!draggable) return;

            const droppedId = draggable.getAttribute('data-id');
            const targetId = zone.getAttribute('data-target');
            const targetContainer = zone.querySelector('.drop-target');

            // If it already has a child, don't allow drop or replace it
            if (targetContainer.children.length > 0) {
                document.getElementById('labels-container').appendChild(targetContainer.firstChild);
            }

            targetContainer.appendChild(draggable);

            // Validation
            if (droppedId === targetId) {
                zone.classList.add('correct');
                zone.classList.remove('incorrect');
                draggable.setAttribute('draggable', 'false'); // Lock it in
                draggable.style.cursor = 'default';
                draggable.style.border = 'none';
                draggable.style.background = 'transparent';
            } else {
                zone.classList.add('incorrect');
                zone.classList.remove('correct');
                // Auto return after a short delay
                setTimeout(() => {
                    document.getElementById('labels-container').appendChild(draggable);
                    zone.classList.remove('incorrect');
                }, 1000);
            }
        });
    });
}

function renderBloodFlow(container) {
    container.innerHTML = `
        <div class="sim-wrapper">
            <div class="sim-header">
                <h2>Flow of Blood (Double Circulation)</h2>
                <p>Observe how oxygenated (red) and deoxygenated (blue) blood moves through the heart.</p>
            </div>
            <div class="sim-content blood-flow-sim">
                <div class="circulation-system">
                    <div class="organ-node">Lungs</div>
                    <div class="heart-node" id="heart-node"><span>Heart</span></div>
                    <div class="organ-node">Body Organs</div>
                </div>
                
                <!-- Path lines -->
                <div class="blood-path path-heart-lung-left"></div>
                <div class="blood-path path-lung-heart-right"></div>
                <div class="blood-path path-body-heart-left"></div>
                <div class="blood-path path-heart-body-right"></div>

                <!-- Blood cells (animated via JS) -->
                <div id="blood-cells-container"></div>
            </div>
            <div class="sim-controls">
                <button class="primary-btn" id="start-heart-btn">Start Heartbeat</button>
            </div>
        </div>
    `;

    const startBtn = document.getElementById('start-heart-btn');
    const heart = document.getElementById('heart-node');
    const cellsContainer = document.getElementById('blood-cells-container');
    
    let isBeating = false;
    let beatInterval;
    let spawnInterval;

    startBtn.addEventListener('click', () => {
        isBeating = !isBeating;
        
        if (isBeating) {
            startBtn.textContent = 'Stop Heartbeat';
            startBtn.style.background = 'var(--accent-red)';
            
            // Heartbeat animation
            beatInterval = setInterval(() => {
                heart.classList.add('beat');
                setTimeout(() => heart.classList.remove('beat'), 150);
            }, 1000); // 60 BPM

            // Spawn blood cells anatomically correct (patient's right = left diagram)
            spawnInterval = setInterval(() => {
                spawnCell('deoxy', 'heart-lung-left');   // Deoxy blood up to lungs
                spawnCell('oxy', 'lung-heart-right');    // Oxy blood down from lungs
                spawnCell('oxy', 'heart-body-right');    // Oxy blood down to body
                spawnCell('deoxy', 'body-heart-left');   // Deoxy blood up from body
            }, 1000);
            
        } else {
            startBtn.textContent = 'Start Heartbeat';
            startBtn.style.background = '';
            clearInterval(beatInterval);
            clearInterval(spawnInterval);
            cellsContainer.innerHTML = ''; // clear cells
        }
    });

    function spawnCell(type, route) {
        const cell = document.createElement('div');
        cell.className = `blood-cell ${type}`;
        cell.style.display = 'block';
        
        const centerX = cellsContainer.parentElement.offsetWidth / 2;
        
        if (route === 'heart-lung-left') {
            cell.style.left = `${centerX - 60}px`;
            cell.style.top = '140px';
            cell.style.animation = 'flowUp 2s linear forwards';
        } else if (route === 'lung-heart-right') {
            cell.style.left = `${centerX + 50}px`;
            cell.style.top = '40px';
            cell.style.animation = 'flowDown 2s linear forwards';
        } else if (route === 'heart-body-right') {
            cell.style.left = `${centerX + 50}px`;
            cell.style.bottom = '140px';
            cell.style.animation = 'flowDownBody 2s linear forwards';
        } else if (route === 'body-heart-left') {
            cell.style.left = `${centerX - 60}px`;
            cell.style.bottom = '40px';
            cell.style.animation = 'flowUpBody 2s linear forwards';
        }

        cellsContainer.appendChild(cell);
        
        // Remove after animation completes
        setTimeout(() => {
            if(cell.parentElement) cell.remove();
        }, 2000);
    }
}

function renderIodineTest(container) {
    container.innerHTML = `
        <div class="sim-wrapper">
            <div class="sim-header">
                <h2>Iodine Starch Test</h2>
                <p>Perform the steps to test a leaf for the presence of starch.</p>
            </div>
            <div class="sim-content iodine-sim">
                <div class="lab-bench">
                    <div class="test-leaf" id="test-leaf"></div>
                </div>
                <div class="lab-steps">
                    <button class="step-btn active-step" id="step-1">1. Boil in Water</button>
                    <button class="step-btn" id="step-2" disabled>2. Boil in Alcohol</button>
                    <button class="step-btn" id="step-3" disabled>3. Wash & Add Iodine</button>
                </div>
            </div>
            <div class="sim-controls">
                <button class="primary-btn" id="reset-iodine-btn" style="display: none;">Reset Experiment</button>
            </div>
        </div>
    `;

    const leaf = document.getElementById('test-leaf');
    const step1 = document.getElementById('step-1');
    const step2 = document.getElementById('step-2');
    const step3 = document.getElementById('step-3');
    const resetBtn = document.getElementById('reset-iodine-btn');

    step1.addEventListener('click', () => {
        leaf.classList.add('boiled-water');
        step1.classList.remove('active-step');
        step1.disabled = true;
        
        step2.disabled = false;
        step2.classList.add('active-step');
    });

    step2.addEventListener('click', () => {
        leaf.classList.add('boiled-alcohol');
        step2.classList.remove('active-step');
        step2.disabled = true;
        
        step3.disabled = false;
        step3.classList.add('active-step');
    });

    step3.addEventListener('click', () => {
        leaf.classList.add('iodine-added');
        step3.classList.remove('active-step');
        step3.disabled = true;
        
        resetBtn.style.display = 'block';
    });

    resetBtn.addEventListener('click', () => {
        leaf.className = 'test-leaf';
        
        step1.disabled = false;
        step1.classList.add('active-step');
        
        step2.disabled = true;
        step2.classList.remove('active-step');
        
        step3.disabled = true;
        step3.classList.remove('active-step');
        
        resetBtn.style.display = 'none';
    });
}

function renderCO2Test(container) {
    container.innerHTML = `
        <div class="sim-wrapper">
            <div class="sim-header">
                <h2>Carbon Dioxide Test in Breathing</h2>
                <p>Observe the effect of atmospheric air vs exhaled air on lime water.</p>
            </div>
            <div class="sim-content co2-sim">
                <div class="tube-container">
                    <div class="test-tube">
                        <div class="tube-pipe"></div>
                        <div class="lime-water" id="lime-water-1">
                            <div class="bubbles" id="bubbles-1">
                                <div class="bubble"></div><div class="bubble"></div><div class="bubble"></div>
                            </div>
                        </div>
                    </div>
                    <button class="primary-btn" id="pump-air-btn">Pump Atmospheric Air</button>
                </div>
                
                <div class="tube-container">
                    <div class="test-tube">
                        <div class="tube-pipe" style="background: var(--accent-pink);"></div>
                        <div class="lime-water" id="lime-water-2">
                            <div class="bubbles" id="bubbles-2">
                                <div class="bubble"></div><div class="bubble"></div><div class="bubble"></div>
                            </div>
                        </div>
                    </div>
                    <button class="primary-btn" id="blow-air-btn" style="background: linear-gradient(45deg, var(--accent-pink), var(--accent-purple))">Blow Exhaled Air</button>
                </div>
            </div>
        </div>
    `;

    const pumpBtn = document.getElementById('pump-air-btn');
    const blowBtn = document.getElementById('blow-air-btn');
    
    const bubbles1 = document.getElementById('bubbles-1');
    const bubbles2 = document.getElementById('bubbles-2');
    const limeWater2 = document.getElementById('lime-water-2');

    let pumpTimeout, blowTimeout;

    pumpBtn.addEventListener('mousedown', () => {
        bubbles1.classList.add('active');
        pumpBtn.textContent = 'Pumping...';
    });

    pumpBtn.addEventListener('mouseup', () => stopPump());
    pumpBtn.addEventListener('mouseleave', () => stopPump());

    function stopPump() {
        bubbles1.classList.remove('active');
        pumpBtn.textContent = 'Pump Atmospheric Air';
    }

    let blowCount = 0;
    blowBtn.addEventListener('mousedown', () => {
        bubbles2.classList.add('active');
        blowBtn.textContent = 'Exhaling...';
        blowCount++;
        
        // Gradually turn milky
        if (blowCount > 10) {
            limeWater2.classList.add('milky');
            blowBtn.textContent = 'Lime Water Milky!';
            blowBtn.disabled = true;
        }
    });

    blowBtn.addEventListener('mouseup', () => stopBlow());
    blowBtn.addEventListener('mouseleave', () => stopBlow());

    function stopBlow() {
        bubbles2.classList.remove('active');
        if (!blowBtn.disabled) {
            blowBtn.textContent = 'Blow Exhaled Air';
        }
    }
}

function renderRespirationChart(container) {
    container.innerHTML = `
        <div class="sim-wrapper">
            <div class="sim-header">
                <h2>Breakdown of Glucose by Various Pathways</h2>
                <p>Click on the conditions to reveal the end products of respiration.</p>
            </div>
            <div class="sim-content respiration-sim">
                <div class="chart-node highlight" id="node-glucose">
                    Glucose<br><small>(6-carbon molecule)</small>
                </div>
                
                <div class="arrow-down"></div>
                
                <div class="chart-node highlight">
                    Pyruvate + Energy<br><small>(3-carbon molecule)<br>in Cytoplasm</small>
                </div>
                
                <div class="arrow-down" style="height: 30px;"></div>
                
                <div class="branches">
                    <div class="branch">
                        <button class="condition-btn" id="btn-absence">Absence of Oxygen<br><small>(in yeast)</small></button>
                        <div class="result-node" id="res-absence">
                            Ethanol + CO₂ + Energy<br><small>(2-carbon molecule)</small>
                        </div>
                    </div>
                    
                    <div class="branch">
                        <button class="condition-btn" id="btn-lack">Lack of Oxygen<br><small>(in our muscle cells)</small></button>
                        <div class="result-node" id="res-lack">
                            Lactic acid + Energy<br><small>(3-carbon molecule)</small>
                        </div>
                    </div>
                    
                    <div class="branch">
                        <button class="condition-btn" id="btn-presence">Presence of Oxygen<br><small>(in mitochondria)</small></button>
                        <div class="result-node" id="res-presence">
                            CO₂ + Water + Energy
                        </div>
                    </div>
                </div>
            </div>
            <div class="sim-controls">
                <button class="primary-btn" id="reset-chart-btn" style="display: none;">Reset Chart</button>
            </div>
        </div>
    `;

    const btnAbsence = document.getElementById('btn-absence');
    const btnLack = document.getElementById('btn-lack');
    const btnPresence = document.getElementById('btn-presence');
    
    const resAbsence = document.getElementById('res-absence');
    const resLack = document.getElementById('res-lack');
    const resPresence = document.getElementById('res-presence');
    
    const resetBtn = document.getElementById('reset-chart-btn');

    let revealed = 0;

    function reveal(btn, res) {
        btn.style.background = 'var(--accent-purple)';
        res.classList.add('visible');
        btn.disabled = true;
        revealed++;
        if(revealed === 3) {
            resetBtn.style.display = 'block';
        }
    }

    btnAbsence.addEventListener('click', () => reveal(btnAbsence, resAbsence));
    btnLack.addEventListener('click', () => reveal(btnLack, resLack));
    btnPresence.addEventListener('click', () => reveal(btnPresence, resPresence));

    resetBtn.addEventListener('click', () => {
        revealed = 0;
        
        btnAbsence.style.background = '';
        btnAbsence.disabled = false;
        resAbsence.classList.remove('visible');
        
        btnLack.style.background = '';
        btnLack.disabled = false;
        resLack.classList.remove('visible');
        
        btnPresence.style.background = '';
        btnPresence.disabled = false;
        resPresence.classList.remove('visible');
        
        resetBtn.style.display = 'none';
    });
}
