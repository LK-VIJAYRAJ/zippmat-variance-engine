/* ========================================
   ZippMat Wireframe — Application Logic v2
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

    // ===========================
    // Floating Particles
    // ===========================
    const particleContainer = document.getElementById('particles');
    if (particleContainer) {
        for (let i = 0; i < 30; i++) {
            const p = document.createElement('div');
            p.className = 'particle';
            p.style.left = Math.random() * 100 + '%';
            p.style.animationDuration = (8 + Math.random() * 15) + 's';
            p.style.animationDelay = -(Math.random() * 20) + 's';
            p.style.width = (2 + Math.random() * 3) + 'px';
            p.style.height = p.style.width;
            p.style.opacity = 0.1 + Math.random() * 0.3;
            particleContainer.appendChild(p);
        }
    }

    // ===========================
    // Navigation
    // ===========================
    const navItems = document.querySelectorAll('.nav-item');
    const screens = document.querySelectorAll('.screen');

    function navigateTo(screenId) {
        navItems.forEach(n => n.classList.remove('active'));
        const navItem = document.querySelector(`[data-screen="${screenId}"]`);
        if (navItem) navItem.classList.add('active');

        screens.forEach(s => s.classList.remove('active'));
        const target = document.getElementById(`screen-${screenId}`);
        if (target) target.classList.add('active');

        // Trigger chart animations when dashboard is shown
        if (screenId === 'dashboard') {
            animateKPIs();
            animateChartBars();
        }
    }

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.dataset.screen;
            if (target) navigateTo(target);
        });
    });

    // Flow card navigation
    document.querySelectorAll('.flow-card[data-target]').forEach(card => {
        card.addEventListener('click', () => {
            navigateTo(card.dataset.target);
        });
    });

    // ===========================
    // Gate Entry Wizard
    // ===========================
    const spDots = document.querySelectorAll('.sp-dot');
    const spFill = document.getElementById('sp-fill');

    function gateGoToStep(num) {
        document.querySelectorAll('.wizard-step').forEach(s => s.classList.remove('active'));
        const target = document.getElementById(`gate-step-${num}`);
        if (target) target.classList.add('active');

        spDots.forEach(dot => {
            const step = parseInt(dot.dataset.step);
            dot.classList.remove('active', 'done');
            if (step === num) dot.classList.add('active');
            if (step < num) dot.classList.add('done');
        });

        // Update progress bar
        if (spFill) {
            const pct = ((num - 0.5) / 3) * 100;
            spFill.style.width = Math.min(pct, 100) + '%';
        }
    }

    // Next / Back
    document.querySelectorAll('.btn-next').forEach(btn => {
        btn.addEventListener('click', () => gateGoToStep(parseInt(btn.dataset.next)));
    });

    document.querySelectorAll('.btn-back').forEach(btn => {
        btn.addEventListener('click', () => gateGoToStep(parseInt(btn.dataset.back)));
    });

    // Photo capture
    document.querySelectorAll('.capture-box').forEach(box => {
        box.addEventListener('click', () => {
            const idle = box.querySelector('.capture-idle');
            const success = box.querySelector('.capture-success');
            if (idle && success) {
                idle.style.display = 'none';
                success.style.display = 'flex';
                showToast('Photo captured successfully', 'success');
            }
        });
    });

    // Material chips
    document.querySelectorAll('.mat-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.mat-chip').forEach(c => c.classList.remove('selected'));
            chip.classList.add('selected');
        });
    });

    // Quality options
    document.querySelectorAll('.quality-opt').forEach(opt => {
        opt.addEventListener('click', () => {
            document.querySelectorAll('.quality-opt').forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
        });
    });

    // Quantity
    const gateQty = document.getElementById('gate-qty');
    document.getElementById('qty-plus')?.addEventListener('click', () => {
        gateQty.value = parseInt(gateQty.value) + 1;
    });
    document.getElementById('qty-minus')?.addEventListener('click', () => {
        if (parseInt(gateQty.value) > 0) gateQty.value = parseInt(gateQty.value) - 1;
    });

    // Submit
    document.getElementById('gate-submit')?.addEventListener('click', () => {
        document.querySelectorAll('.wizard-step').forEach(s => {
            s.classList.remove('active');
            s.style.display = 'none';
        });
        const success = document.getElementById('gate-step-success');
        if (success) {
            success.style.display = 'block';
            success.classList.add('active');
        }
        spDots.forEach(d => d.classList.add('done'));
        if (spFill) spFill.style.width = '100%';
        showToast('Entry logged! Sent to Store Manager.', 'success');
    });

    // Reset
    document.getElementById('gate-reset')?.addEventListener('click', () => {
        document.querySelectorAll('.wizard-step').forEach(s => {
            s.style.display = '';
            s.classList.remove('active');
        });
        document.getElementById('gate-step-success').style.display = 'none';
        gateGoToStep(1);
        document.querySelectorAll('.capture-idle').forEach(i => i.style.display = 'flex');
        document.querySelectorAll('.capture-success').forEach(s => s.style.display = 'none');
    });

    // ===========================
    // Store Verification
    // ===========================
    const storeQty = document.getElementById('store-qty');
    const variancePct = document.getElementById('variance-pct');
    const varianceTier = document.getElementById('variance-tier');
    const vmNeedle = document.getElementById('vm-needle');
    const verifyGateQty = document.getElementById('verify-gate-qty');
    const verifyMaterialName = document.getElementById('verify-material-name');
    const verifyUnit = document.getElementById('verify-unit');

    // Queue items
    document.querySelectorAll('.q-item').forEach(item => {
        item.addEventListener('click', () => {
            document.querySelectorAll('.q-item').forEach(i => i.classList.remove('active-q'));
            item.classList.add('active-q');

            const ch = item.dataset.challan;
            const mat = item.dataset.material;
            const unit = item.dataset.unit;

            if (verifyGateQty) verifyGateQty.textContent = ch;
            if (verifyMaterialName) verifyMaterialName.textContent = mat;
            if (verifyUnit) verifyUnit.textContent = unit;
            if (storeQty) storeQty.value = Math.round(ch * 0.96);
            updateVariance();
        });
    });

    function updateVariance() {
        const activeQ = document.querySelector('.q-item.active-q');
        if (!activeQ || !storeQty) return;

        const ch = parseInt(activeQ.dataset.challan);
        const ph = parseInt(storeQty.value) || 0;
        const variance = ((ch - ph) / ch) * 100;
        const abs = Math.abs(variance);

        if (variancePct) {
            variancePct.textContent = (variance >= 0 ? '−' : '+') + abs.toFixed(1) + '%';
        }

        let tierClass, tierIcon, tierText;

        if (abs <= 2) {
            tierClass = 'green-state';
            tierIcon = 'check_circle';
            tierText = 'GREEN — Auto-Approved';
        } else if (abs <= 5) {
            tierClass = 'yellow-state';
            tierIcon = 'warning';
            tierText = 'YELLOW — Flagged for Review';
        } else {
            tierClass = 'red-state';
            tierIcon = 'error';
            tierText = 'RED — Requires Approval';
        }

        if (varianceTier) {
            varianceTier.className = 'vm-tier ' + tierClass;
            varianceTier.innerHTML = `<span class="material-symbols-rounded">${tierIcon}</span> ${tierText}`;
        }

        if (vmNeedle) {
            const pos = Math.min(abs * 10, 100);
            vmNeedle.style.left = pos + '%';
        }
    }

    storeQty?.addEventListener('input', updateVariance);

    // Store submit
    document.getElementById('store-submit')?.addEventListener('click', () => {
        const activeQ = document.querySelector('.q-item.active-q');
        if (activeQ) {
            const status = activeQ.querySelector('.q-status');
            if (status) {
                status.textContent = 'Verified';
                status.className = 'q-status verified';
            }
        }
        showToast('Verification submitted to Variance Engine', 'success');
    });

    // ===========================
    // Variance Calculator
    // ===========================
    const calcChallan = document.getElementById('calc-challan');
    const calcPhysical = document.getElementById('calc-physical');
    const calcPct = document.getElementById('calc-pct');
    const calcTier = document.getElementById('calc-tier');
    const calcAction = document.getElementById('calc-action');
    const calcResult = document.getElementById('calc-result');

    function updateCalc() {
        if (!calcChallan || !calcPhysical) return;

        const ch = parseInt(calcChallan.value) || 0;
        const ph = parseInt(calcPhysical.value) || 0;
        if (ch === 0) return;

        const variance = ((ch - ph) / ch) * 100;
        const abs = Math.abs(variance);

        if (calcPct) calcPct.textContent = abs.toFixed(1) + '%';

        if (abs <= 2) {
            if (calcTier) calcTier.textContent = '🟢 GREEN ZONE';
            if (calcAction) calcAction.textContent = 'Auto-approved. Logged for audit trail.';
            if (calcResult) calcResult.style.borderColor = 'rgba(52, 211, 153, 0.3)';
            if (calcPct) calcPct.style.color = '#34d399';
        } else if (abs <= 5) {
            if (calcTier) calcTier.textContent = '🟡 YELLOW ZONE';
            if (calcAction) calcAction.textContent = 'Flagged for Site Engineer review. Construction continues.';
            if (calcResult) calcResult.style.borderColor = 'rgba(251, 191, 36, 0.3)';
            if (calcPct) calcPct.style.color = '#fbbf24';
        } else {
            if (calcTier) calcTier.textContent = '🔴 RED ZONE';
            if (calcAction) calcAction.textContent = 'Escalated to PM. Supplier investigation may be triggered.';
            if (calcResult) calcResult.style.borderColor = 'rgba(248, 113, 113, 0.3)';
            if (calcPct) calcPct.style.color = '#f87171';
        }
    }

    calcChallan?.addEventListener('input', updateCalc);
    calcPhysical?.addEventListener('input', updateCalc);

    // ===========================
    // Dashboard Approval Buttons
    // ===========================
    document.querySelectorAll('.approve-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.appr-card');
            if (card) {
                card.style.transition = 'all 0.4s ease';
                card.style.opacity = '0.3';
                card.style.transform = 'translateX(20px)';
                card.style.pointerEvents = 'none';
                showToast('Approved! Variance accepted.', 'success');
            }
        });
    });

    document.querySelectorAll('.invest-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            showToast('Investigation ticket created.', 'info');
        });
    });

    document.querySelectorAll('.reject-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.appr-card');
            if (card) {
                card.style.transition = 'all 0.4s ease';
                card.style.opacity = '0.3';
                card.style.transform = 'translateX(-20px)';
                card.style.pointerEvents = 'none';
                showToast('Rejected. Supplier notified.', 'error');
            }
        });
    });

    // KPI Animations
    function animateKPIs() {
        document.querySelectorAll('.kpi-number').forEach(el => {
            const target = parseInt(el.dataset.target);
            if (isNaN(target)) return;
            el.textContent = '0';
            let current = 0;
            const step = target / 30;
            const interval = setInterval(() => {
                current += step;
                if (current >= target) {
                    el.textContent = target;
                    clearInterval(interval);
                } else {
                    el.textContent = Math.floor(current);
                }
            }, 30);
        });
    }

    // Chart bar animations
    function animateChartBars() {
        document.querySelectorAll('.cb-bar').forEach((bar, i) => {
            const w = bar.dataset.w;
            bar.style.width = '0%';
            setTimeout(() => {
                bar.style.width = w + '%';
            }, i * 120 + 200);
        });
    }

    // ===========================
    // Simulation
    // ===========================
    const scenarios = {
        green: {
            challan: 500, physical: 498, variance: 0.4,
            tier: 'GREEN', emoji: '🟢',
            action: 'Auto-approved by system. Logged to audit trail.',
            result: '🏗️ ZERO IMPACT — Construction never stopped. Workers continued as normal.'
        },
        yellow: {
            challan: 500, physical: 480, variance: 4.0,
            tier: 'YELLOW', emoji: '🟡',
            action: 'Site Engineer Priya notified via push notification. Reviewing async.',
            result: '🏗️ NON-STALLING — Construction continues. Paperwork resolves in background.'
        },
        red: {
            challan: 500, physical: 450, variance: 10.0,
            tier: 'RED', emoji: '🔴',
            action: 'PM Suresh alerted immediately. Supplier investigation initiated.',
            result: '🏗️ NON-STALLING — Even at 10% variance, construction does NOT stop.'
        }
    };

    let simRunning = false;
    const simStart = document.getElementById('sim-start');
    const simReset = document.getElementById('sim-reset');
    const simScenario = document.getElementById('sim-scenario');

    simStart?.addEventListener('click', () => {
        if (simRunning) return;
        simRunning = true;
        simStart.disabled = true;
        simReset.disabled = false;
        runSimulation(scenarios[simScenario.value]);
    });

    simReset?.addEventListener('click', resetSimulation);

    function runSimulation(sc) {
        const steps = [
            { id: 'sim-s1', time: '14:32:15', data: `📋 Challan: ${sc.challan} Steel Rebars | Vehicle: KA-01-AB-1234 | Supplier: Tata Steel` },
            { id: 'sim-s2', time: '14:47:30', data: `📦 Physical Count: ${sc.physical} pcs | Quality: Good | 2 photos attached` },
            { id: 'sim-s3', time: '14:47:31', data: `⚖️ Variance: ${sc.variance}% | Tier: ${sc.emoji} ${sc.tier}` },
            { id: 'sim-s4', time: '14:47:32', data: `📊 ${sc.action}` },
            { id: 'sim-s5', time: '14:47:33', data: sc.result }
        ];

        let i = 0;

        function next() {
            if (i >= steps.length || !simRunning) return;

            // Mark previous done
            if (i > 0) {
                const prev = document.getElementById(steps[i - 1].id);
                prev.classList.remove('active-sim');
                prev.classList.add('done-sim');
            }

            const step = steps[i];
            const el = document.getElementById(step.id);
            el.classList.add('active-sim');

            const timeEl = document.getElementById(`sim-t${i + 1}`);
            if (timeEl) timeEl.textContent = step.time;

            const dataEl = document.getElementById(`sim-d${i + 1}`);
            if (dataEl) {
                dataEl.textContent = step.data;
                dataEl.classList.add('visible');
            }

            i++;
            if (i < steps.length) {
                setTimeout(next, 1500);
            } else {
                setTimeout(() => {
                    el.classList.remove('active-sim');
                    el.classList.add('done-sim');
                    simRunning = false;
                    showToast(`Simulation complete — ${sc.emoji} ${sc.tier}`, 'success');
                }, 1500);
            }
        }

        next();
    }

    function resetSimulation() {
        simRunning = false;
        simStart.disabled = false;
        simReset.disabled = true;

        for (let i = 1; i <= 5; i++) {
            const node = document.getElementById(`sim-s${i}`);
            node.classList.remove('active-sim', 'done-sim');
            const time = document.getElementById(`sim-t${i}`);
            if (time) time.textContent = '';
            const data = document.getElementById(`sim-d${i}`);
            if (data) { data.textContent = ''; data.classList.remove('visible'); }
        }
    }

    // ===========================
    // Toast
    // ===========================
    function showToast(msg, type = 'info') {
        const rack = document.getElementById('toast-rack');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = msg;
        rack.appendChild(toast);
        setTimeout(() => {
            toast.style.transition = 'all 0.3s ease';
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(10px) scale(0.95)';
            setTimeout(() => toast.remove(), 300);
        }, 2800);
    }

    // ===========================
    // Live Clock
    // ===========================
    function updateClock() {
        const now = new Date();
        const t = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
        const el = document.getElementById('gate-time');
        if (el) el.textContent = t;
    }
    setInterval(updateClock, 1000);
    updateClock();

});
