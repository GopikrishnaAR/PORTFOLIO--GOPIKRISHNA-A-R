// admin.js
import { 
    isFirebaseConfigured,
    fetchSkills,
    fetchProjects,
    fetchCertifications,
    fetchCheckpoints,
    addDocument,
    updateDocument,
    deleteDocument
} from "./firebase-db.js";

// Access credentials
const ADMIN_PASSWORD = "gopxz";

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================================================
    // Passcode Validation and Authentication
    // ==========================================================================
    const lockScreen = document.getElementById('lock-screen');
    const adminDashboard = document.getElementById('admin-dashboard');
    const passcodeField = document.getElementById('passcode-field');
    const unlockBtn = document.getElementById('unlock-btn');
    const loginError = document.getElementById('login-error-msg');
    const logoutBtn = document.getElementById('logout-btn');
    const warningBanner = document.getElementById('firebase-warning-banner');

    function checkAuth() {
        if (localStorage.getItem('adminSession') === 'active') {
            lockScreen.style.display = 'none';
            adminDashboard.style.display = 'block';
            initDashboard();
        }
    }
    
    unlockBtn.addEventListener('click', attemptUnlock);
    passcodeField.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') attemptUnlock();
    });

    function attemptUnlock() {
        const passwordInput = passcodeField.value.trim();
        if (passwordInput === ADMIN_PASSWORD) {
            localStorage.setItem('adminSession', 'active');
            lockScreen.style.display = 'none';
            adminDashboard.style.display = 'block';
            loginError.style.display = 'none';
            initDashboard();
        } else {
            loginError.style.display = 'block';
            passcodeField.value = '';
            passcodeField.focus();
        }
    }

    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('adminSession');
        window.location.reload();
    });

    // Run Auth check
    checkAuth();

    // ==========================================================================
    // Tab Switching Logic
    // ==========================================================================
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const targetTab = btn.getAttribute('data-tab');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // ==========================================================================
    // Dashboard Initialization
    // ==========================================================================
    function initDashboard() {
        if (!isFirebaseConfigured()) {
            warningBanner.style.display = 'block';
            return;
        }

        // Load all data
        loadSkillsList();
        loadProjectsList();
        loadCertsList();
        loadCheckpointsList();
    }

    // ==========================================================================
    // SECTION: Skills Telemetry Management
    // ==========================================================================
    const skillForm = document.getElementById('skill-form');
    const skillsTableBody = document.getElementById('skills-table-body');
    const cancelSkillEditBtn = document.getElementById('cancel-skill-edit');

    skillForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const skillId = document.getElementById('skill-id').value;
        const skillData = {
            name: document.getElementById('skill-name').value,
            value: parseInt(document.getElementById('skill-value').value),
            category: document.getElementById('skill-category').value
        };

        try {
            if (skillId) {
                // Update
                await updateDocument('skills', skillId, skillData);
                console.log("Skill updated successfully.");
            } else {
                // Add
                await addDocument('skills', skillData);
                console.log("Skill added successfully.");
            }
            resetSkillForm();
            loadSkillsList();
        } catch (error) {
            alert("Error writing skill: " + error.message);
        }
    });

    cancelSkillEditBtn.addEventListener('click', resetSkillForm);

    function resetSkillForm() {
        skillForm.reset();
        document.getElementById('skill-id').value = '';
        cancelSkillEditBtn.style.display = 'none';
        skillForm.querySelector('.submit-btn').innerHTML = '<i class="fa-solid fa-save"></i> WRITE TELEMETRY BLOCK';
    }

    async function loadSkillsList() {
        skillsTableBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Loading telemetry blocks...</td></tr>';
        const skills = await fetchSkills();
        skillsTableBody.innerHTML = '';
        
        if (!skills) {
            skillsTableBody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No skills found. Add your first skill!</td></tr>';
            return;
        }

        skills.forEach(skill => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${skill.name}</strong></td>
                <td>${skill.value}%</td>
                <td><span style="color: var(--neon-cyan); text-transform: uppercase;">${skill.category}</span></td>
                <td>
                    <div class="item-actions">
                        <button class="action-btn edit" data-id="${skill.id}"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button class="action-btn delete" data-id="${skill.id}"><i class="fa-solid fa-trash"></i> Delete</button>
                    </div>
                </td>
            `;

            // Bind Actions
            tr.querySelector('.edit').addEventListener('click', () => editSkill(skill));
            tr.querySelector('.delete').addEventListener('click', () => deleteSkill(skill.id));
            skillsTableBody.appendChild(tr);
        });
    }

    function editSkill(skill) {
        document.getElementById('skill-id').value = skill.id;
        document.getElementById('skill-name').value = skill.name;
        document.getElementById('skill-value').value = skill.value;
        document.getElementById('skill-category').value = skill.category;
        
        cancelSkillEditBtn.style.display = 'inline-block';
        skillForm.querySelector('.submit-btn').innerHTML = '<i class="fa-solid fa-save"></i> UPDATE TELEMETRY BLOCK';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function deleteSkill(id) {
        if (confirm("Are you sure you want to delete this telemetry block?")) {
            await deleteDocument('skills', id);
            loadSkillsList();
        }
    }

    // ==========================================================================
    // SECTION: Projects Garage Management
    // ==========================================================================
    const projectForm = document.getElementById('project-form');
    const projectsTableBody = document.getElementById('projects-table-body');
    const addFeatureBtn = document.getElementById('add-feature-btn');
    const featuresContainer = document.getElementById('project-features-container');
    const cancelProjectEditBtn = document.getElementById('cancel-project-edit');

    // Add feature bullet input
    addFeatureBtn.addEventListener('click', () => {
        addFeatureRow("");
    });

    function addFeatureRow(text = "") {
        const row = document.createElement('div');
        row.className = 'feature-item-row';
        row.innerHTML = `
            <input type="text" class="proj-feature-input" value="${text}" placeholder="e.g. Visualizes data flow dynamically" required>
            <button type="button" class="action-btn delete remove-feature-btn"><i class="fa-solid fa-trash"></i></button>
        `;
        row.querySelector('.remove-feature-btn').addEventListener('click', () => row.remove());
        featuresContainer.appendChild(row);
    }

    projectForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const docId = document.getElementById('project-id').value;
        const slug = document.getElementById('proj-slug').value.trim();

        // Collect feature inputs
        const featureInputs = document.querySelectorAll('.proj-feature-input');
        const features = [];
        featureInputs.forEach(input => {
            if (input.value.trim()) features.push(input.value.trim());
        });

        const projectData = {
            title: document.getElementById('proj-name-field').value,
            badge: document.getElementById('proj-badge-field').value,
            classLabel: document.getElementById('proj-class-field').value,
            stack: document.getElementById('proj-stack-field').value,
            mechanics: document.getElementById('proj-mech-field').value,
            carType: document.getElementById('proj-car-field').value,
            features: features
        };

        try {
            if (docId) {
                // Update
                await updateDocument('projects', docId, projectData);
                console.log("Project updated successfully.");
            } else {
                // Add with custom ID (slug)
                await addDocument('projects', projectData, slug);
                console.log("Project added successfully.");
            }
            resetProjectForm();
            loadProjectsList();
        } catch (error) {
            alert("Error writing project: " + error.message);
        }
    });

    cancelProjectEditBtn.addEventListener('click', resetProjectForm);

    function resetProjectForm() {
        projectForm.reset();
        document.getElementById('project-id').value = '';
        document.getElementById('proj-slug').disabled = false;
        featuresContainer.innerHTML = '';
        addFeatureRow(""); // default empty row
        cancelProjectEditBtn.style.display = 'none';
        projectForm.querySelector('.submit-btn').innerHTML = '<i class="fa-solid fa-save"></i> PARK IN SHOWROOM';
    }

    async function loadProjectsList() {
        projectsTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Loading garage showcase...</td></tr>';
        const projects = await fetchProjects();
        projectsTableBody.innerHTML = '';

        if (!projects) {
            projectsTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Showroom empty. Place your first project!</td></tr>';
            return;
        }

        projects.forEach(proj => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><code>${proj.id}</code></td>
                <td><strong>${proj.title}</strong></td>
                <td><span style="color: var(--neon-cyan);">${proj.carType}</span></td>
                <td><small>${proj.stack}</small></td>
                <td>
                    <div class="item-actions">
                        <button class="action-btn edit" data-id="${proj.id}"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button class="action-btn delete" data-id="${proj.id}"><i class="fa-solid fa-trash"></i> Delete</button>
                    </div>
                </td>
            `;

            tr.querySelector('.edit').addEventListener('click', () => editProject(proj));
            tr.querySelector('.delete').addEventListener('click', () => deleteProject(proj.id));
            projectsTableBody.appendChild(tr);
        });
    }

    function editProject(proj) {
        document.getElementById('project-id').value = proj.id;
        document.getElementById('proj-slug').value = proj.id;
        document.getElementById('proj-slug').disabled = true; // Can't edit key slug directly
        
        document.getElementById('proj-name-field').value = proj.title;
        document.getElementById('proj-badge-field').value = proj.badge;
        document.getElementById('proj-class-field').value = proj.classLabel || 'CLASS S';
        document.getElementById('proj-stack-field').value = proj.stack;
        document.getElementById('proj-mech-field').value = proj.mechanics;
        document.getElementById('proj-car-field').value = proj.carType;
        
        // Populate features
        featuresContainer.innerHTML = '';
        if (Array.isArray(proj.features) && proj.features.length > 0) {
            proj.features.forEach(feat => addFeatureRow(feat));
        } else {
            addFeatureRow("");
        }

        cancelProjectEditBtn.style.display = 'inline-block';
        projectForm.querySelector('.submit-btn').innerHTML = '<i class="fa-solid fa-save"></i> UPDATE SHOWROOM CARD';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function deleteProject(id) {
        if (confirm("Are you sure you want to remove this project from the showroom?")) {
            await deleteDocument('projects', id);
            loadProjectsList();
        }
    }

    // ==========================================================================
    // SECTION: Certifications & Internships Management
    // ==========================================================================
    const certForm = document.getElementById('cert-form');
    const certsTableBody = document.getElementById('certs-table-body');
    const cancelCertEditBtn = document.getElementById('cancel-cert-edit');

    certForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const certId = document.getElementById('cert-id').value;
        const certData = {
            title: document.getElementById('cert-title').value,
            organization: document.getElementById('cert-org').value,
            type: document.getElementById('cert-type').value,
            durationOrProvider: document.getElementById('cert-duration').value,
            description: document.getElementById('cert-desc').value
        };

        try {
            if (certId) {
                await updateDocument('certifications', certId, certData);
                console.log("Certificate updated successfully.");
            } else {
                await addDocument('certifications', certData);
                console.log("Certificate added successfully.");
            }
            resetCertForm();
            loadCertsList();
        } catch (error) {
            alert("Error writing certificate: " + error.message);
        }
    });

    cancelCertEditBtn.addEventListener('click', resetCertForm);

    function resetCertForm() {
        certForm.reset();
        document.getElementById('cert-id').value = '';
        cancelCertEditBtn.style.display = 'none';
        certForm.querySelector('.submit-btn').innerHTML = '<i class="fa-solid fa-save"></i> WRITE MOD SPECS';
    }

    async function loadCertsList() {
        certsTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Loading tuning modifications...</td></tr>';
        const certs = await fetchCertifications();
        certsTableBody.innerHTML = '';

        if (!certs) {
            certsTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No certification/internship found. Add your first mod!</td></tr>';
            return;
        }

        certs.forEach(cert => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${cert.title}</strong></td>
                <td>${cert.organization}</td>
                <td><span style="color: var(--neon-cyan);">${cert.type.toUpperCase()}</span></td>
                <td><small>${cert.durationOrProvider}</small></td>
                <td>
                    <div class="item-actions">
                        <button class="action-btn edit" data-id="${cert.id}"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button class="action-btn delete" data-id="${cert.id}"><i class="fa-solid fa-trash"></i> Delete</button>
                    </div>
                </td>
            `;

            tr.querySelector('.edit').addEventListener('click', () => editCert(cert));
            tr.querySelector('.delete').addEventListener('click', () => deleteCert(cert.id));
            certsTableBody.appendChild(tr);
        });
    }

    function editCert(cert) {
        document.getElementById('cert-id').value = cert.id;
        document.getElementById('cert-title').value = cert.title;
        document.getElementById('cert-org').value = cert.organization;
        document.getElementById('cert-type').value = cert.type;
        document.getElementById('cert-duration').value = cert.durationOrProvider;
        document.getElementById('cert-desc').value = cert.description || '';

        cancelCertEditBtn.style.display = 'inline-block';
        certForm.querySelector('.submit-btn').innerHTML = '<i class="fa-solid fa-save"></i> UPDATE MOD SPECS';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function deleteCert(id) {
        if (confirm("Are you sure you want to delete this tuning block?")) {
            await deleteDocument('certifications', id);
            loadCertsList();
        }
    }

    // ==========================================================================
    // SECTION: Education Checkpoints Management
    // ==========================================================================
    const checkpointForm = document.getElementById('checkpoint-form');
    const checkpointsTableBody = document.getElementById('checkpoints-table-body');
    const cancelCpEditBtn = document.getElementById('cancel-cp-edit');

    checkpointForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const cpId = document.getElementById('checkpoint-id').value;
        const cpData = {
            year: document.getElementById('cp-year').value,
            gpa: document.getElementById('cp-gpa').value,
            degree: document.getElementById('cp-degree').value,
            school: document.getElementById('cp-school').value,
            focus: document.getElementById('cp-focus').value
        };

        try {
            if (cpId) {
                await updateDocument('checkpoints', cpId, cpData);
                console.log("Checkpoint updated successfully.");
            } else {
                await addDocument('checkpoints', cpData);
                console.log("Checkpoint registered successfully.");
            }
            resetCpForm();
            loadCheckpointsList();
        } catch (error) {
            alert("Error writing checkpoint: " + error.message);
        }
    });

    cancelCpEditBtn.addEventListener('click', resetCpForm);

    function resetCpForm() {
        checkpointForm.reset();
        document.getElementById('checkpoint-id').value = '';
        cancelCpEditBtn.style.display = 'none';
        checkpointForm.querySelector('.submit-btn').innerHTML = '<i class="fa-solid fa-save"></i> REGISTER CHECKPOINT';
    }

    async function loadCheckpointsList() {
        checkpointsTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">Loading education checkpoints...</td></tr>';
        const cps = await fetchCheckpoints();
        checkpointsTableBody.innerHTML = '';

        if (!cps) {
            checkpointsTableBody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No checkpoints found. Add your first node!</td></tr>';
            return;
        }

        // Sort descending
        const sorted = cps.sort((a,b) => (parseInt(b.year) || 0) - (parseInt(a.year) || 0));

        sorted.forEach(cp => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${cp.year}</strong></td>
                <td>${cp.degree}</td>
                <td>${cp.school}</td>
                <td>${cp.gpa}</td>
                <td>
                    <div class="item-actions">
                        <button class="action-btn edit" data-id="${cp.id}"><i class="fa-solid fa-pen"></i> Edit</button>
                        <button class="action-btn delete" data-id="${cp.id}"><i class="fa-solid fa-trash"></i> Delete</button>
                    </div>
                </td>
            `;

            tr.querySelector('.edit').addEventListener('click', () => editCp(cp));
            tr.querySelector('.delete').addEventListener('click', () => deleteCp(cp.id));
            checkpointsTableBody.appendChild(tr);
        });
    }

    function editCp(cp) {
        document.getElementById('checkpoint-id').value = cp.id;
        document.getElementById('cp-year').value = cp.year;
        document.getElementById('cp-gpa').value = cp.gpa;
        document.getElementById('cp-degree').value = cp.degree;
        document.getElementById('cp-school').value = cp.school;
        document.getElementById('cp-focus').value = cp.focus || '';

        cancelCpEditBtn.style.display = 'inline-block';
        checkpointForm.querySelector('.submit-btn').innerHTML = '<i class="fa-solid fa-save"></i> UPDATE CHECKPOINT';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function deleteCp(id) {
        if (confirm("Are you sure you want to delete this educational checkpoint?")) {
            await deleteDocument('checkpoints', id);
            loadCheckpointsList();
        }
    }

});
