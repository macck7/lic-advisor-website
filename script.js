document.addEventListener("DOMContentLoaded", () => {
  const WHATSAPP_NUMBER = "919450458838";
  const ADVISOR_EMAIL = "sewaram77048@gmail.com";

  // Dynamically load synced active LIC plans from data/plans.json
  async function loadDynamicPlans() {
    const containers = document.querySelectorAll("[data-plan-group]");
    const syncNote = document.getElementById("plansSyncNote");
    if (!containers.length) return;

    try {
      const resp = await fetch("data/plans.json", { cache: "no-store" });
      if (!resp.ok) return;
      const payload = await resp.json();
      const groups = payload.groups || {};

      containers.forEach((container) => {
        const groupKey = container.dataset.planGroup;
        const plans = groups[groupKey];
        if (!Array.isArray(plans) || !plans.length) return;

        container.innerHTML = "";
        const MAX_INITIAL = 4;
        let expanded = false;

        const renderChips = () => {
          container.innerHTML = "";
          const visible = expanded ? plans : plans.slice(0, MAX_INITIAL);

          visible.forEach((plan) => {
            const link = document.createElement("a");
            link.href = plan.url;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.className = "plan-chip";
            link.title = `${plan.name} • Plan No. ${plan.planNo} • UIN: ${plan.uin}`;

            const shortName = plan.name
              .replace(/^LIC['’]s\s+/i, "")
              .replace(/\s+Plan$/i, "");
            link.textContent = `${shortName} (${plan.planNo}) ↗`;
            container.appendChild(link);
          });

          if (plans.length > MAX_INITIAL) {
            const toggleBtn = document.createElement("button");
            toggleBtn.type = "button";
            toggleBtn.className = "plan-chip-toggle";
            toggleBtn.textContent = expanded
              ? "Show fewer"
              : `+${plans.length - MAX_INITIAL} more plans`;
            toggleBtn.addEventListener("click", () => {
              expanded = !expanded;
              renderChips();
            });
            container.appendChild(toggleBtn);
          }
        };

        renderChips();
      });

      if (syncNote && payload.totalPlans && payload.lastSynced) {
        syncNote.textContent = `${payload.totalPlans} active LIC plans auto-synced from licindia.in (Last synced: ${payload.lastSynced})`;
      }
    } catch {
      // Keep static fallback links when opened offline via file://
    }
  }
  loadDynamicPlans();

  // Set current year in footer
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile navigation toggle
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Toast notification helper
  const toastEl = document.getElementById("toast");
  let toastTimer;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
  }

  // Scroll progress bar, sticky header shadow, back-to-top, and scrollspy
  const scrollProgress = document.getElementById("scrollProgress");
  const siteHeader = document.getElementById("header");
  const backToTopBtn = document.getElementById("backToTop");
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]:not(.nav-cta)');
  const sections = Array.from(navAnchors)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function handleScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProgress && docHeight > 0) {
      const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      scrollProgress.style.width = `${pct}%`;
    }
    if (siteHeader) {
      siteHeader.classList.toggle("scrolled", scrollTop > 12);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", scrollTop > 420);
    }

    let currentId = "";
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 140) {
        currentId = sec.id;
      }
    });
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${currentId}`);
    });
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // Scroll reveal animations
  const revealTargets = document.querySelectorAll(
    ".plan-finder, .plan-card, .calc-card, .service-card, .process-box, .testimonial-card, .faq-item"
  );
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    revealTargets.forEach((el) => {
      el.classList.add("reveal");
      observer.observe(el);
    });
  }

  // Interactive 15-Second Quick Plan Finder
  const finderForBtns = document.querySelectorAll("[data-for]");
  const finderPriorityBtns = document.querySelectorAll("[data-priority]");
  const finderResult = document.getElementById("finderResult");
  const finderTitle = document.getElementById("finderTitle");
  const finderDesc = document.getElementById("finderDesc");
  const finderQuoteBtn = document.getElementById("finderQuoteBtn");

  const FINDER_RECOMMENDATIONS = {
    "family:protection": {
      title: "LIC’s New Tech-Term (954) & Digi Term (876)",
      desc: "Pure protection at low premiums—ideal for securing your family’s lifestyle, home loans, and future EMIs.",
      planValue: "Term Life Insurance (954 / 876 / 887)",
    },
    "family:savings": {
      title: "LIC’s Jeevan Labh (736) & New Jeevan Anand (715)",
      desc: "Disciplined limited-pay savings combined with lifelong risk cover and bonus accumulation.",
      planValue: "Endowment & Whole Life (715 / 736 / 745 / 771)",
    },
    "family:income": {
      title: "LIC’s Jeevan Utsav (771) & Money Back 20Y (720)",
      desc: "Periodic payouts or guaranteed annual survival income for steady recurring family cash flow.",
      planValue: "Money Back Plans (720 / 721 / 748)",
    },
    "family:wealth": {
      title: "LIC’s Index Plus (873) & SIIP (752)",
      desc: "Market-linked ULIP growth across equity/debt funds paired with life insurance protection.",
      planValue: "ULIP Plans (Index Plus 873 / SIIP 752 / Nivesh Plus 749)",
    },
    "child:protection": {
      title: "LIC’s Amritbaal (774) with Premium Waiver Rider",
      desc: "Protects your child’s education fund even in unforeseen circumstances while building guaranteed additions.",
      planValue: "Child Plans (Amritbaal 774 / Jeevan Tarun 734)",
    },
    "child:savings": {
      title: "LIC’s Amritbaal (774) & Jeevan Lakshya (733)",
      desc: "Build a guaranteed corpus aligned with college admission or marriage milestones.",
      planValue: "Child Plans (Amritbaal 774 / Jeevan Tarun 734)",
    },
    "child:income": {
      title: "LIC’s Jeevan Tarun (734) & Children's Money Back (732)",
      desc: "Staggered annual survival benefits from age 18–25 to cover college fees seamlessly.",
      planValue: "Child Plans (Amritbaal 774 / Jeevan Tarun 734)",
    },
    "child:wealth": {
      title: "LIC’s Index Plus (873) for Child Milestones",
      desc: "Long-term market-linked compounding with life cover for higher education goals 10+ years away.",
      planValue: "ULIP Plans (Index Plus 873 / SIIP 752 / Nivesh Plus 749)",
    },
    "retirement:protection": {
      title: "LIC’s Jeevan Umang (745) & Jeevan Utsav (771)",
      desc: "Whole-life cover up to age 100 along with guaranteed yearly survival payouts post-premium term.",
      planValue: "Endowment & Whole Life (715 / 736 / 745 / 771)",
    },
    "retirement:savings": {
      title: "LIC’s New Jeevan Shanti (758) & Smart Pension (879)",
      desc: "Lock in guaranteed deferred or immediate annuity rates for a stress-free retirement corpus.",
      planValue: "Pension & Annuity (857 / 758 / 879)",
    },
    "retirement:income": {
      title: "LIC’s Jeevan Akshay-VII (857) & New Jeevan Shanti (758)",
      desc: "Guaranteed monthly, quarterly, or yearly lifelong pension with optional joint-life spouse cover.",
      planValue: "Pension & Annuity (857 / 758 / 879)",
    },
    "retirement:wealth": {
      title: "LIC’s New Pension Plus (867)",
      desc: "Unit-linked pension accumulation plan to build your retirement fund with systematic fund switching.",
      planValue: "Pension & Annuity (857 / 758 / 879)",
    },
  };

  let selectedFor = "family";
  let selectedPriority = "protection";
  let currentFinderPlanValue = FINDER_RECOMMENDATIONS["family:protection"].planValue;

  function updatePlanFinder() {
    const rec =
      FINDER_RECOMMENDATIONS[`${selectedFor}:${selectedPriority}`] ||
      FINDER_RECOMMENDATIONS["family:protection"];
    if (finderTitle) finderTitle.textContent = rec.title;
    if (finderDesc) finderDesc.textContent = rec.desc;
    currentFinderPlanValue = rec.planValue;
    if (finderResult) {
      finderResult.classList.remove("pulse");
      void finderResult.offsetWidth;
      finderResult.classList.add("pulse");
    }
  }

  finderForBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedFor = btn.dataset.for || "family";
      finderForBtns.forEach((b) => b.classList.toggle("active", b === btn));
      updatePlanFinder();
    });
  });

  finderPriorityBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedPriority = btn.dataset.priority || "protection";
      finderPriorityBtns.forEach((b) => b.classList.toggle("active", b === btn));
      updatePlanFinder();
    });
  });

  // Plan category filter tabs
  const filterBtns = document.querySelectorAll(".filter-btn");
  const planCards = document.querySelectorAll(".plan-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      planCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(" ");
        const show = filter === "all" || categories.includes(filter);
        card.classList.toggle("hidden", !show);
      });
    });
  });

  // Pre-fill form when clicking "Request Quote" on a plan card
  const leadPlanSelect = document.getElementById("leadPlan");
  const leadNameInput = document.getElementById("leadName");
  const contactSection = document.getElementById("contact");

  function selectPlanAndScroll(planName) {
    if (leadPlanSelect && planName) {
      leadPlanSelect.value = planName;
    }
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
    }
    if (leadNameInput) {
      setTimeout(() => leadNameInput.focus(), 450);
    }
    showToast(`Selected "${planName}" — enter your details below.`);
  }

  if (finderQuoteBtn) {
    finderQuoteBtn.addEventListener("click", () => {
      selectPlanAndScroll(currentFinderPlanValue);
    });
  }

  document.querySelectorAll(".plan-select-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectPlanAndScroll(btn.dataset.plan);
    });
  });

  // Interactive Coverage & Savings Estimator
  const calcAge = document.getElementById("calcAge");
  const calcMonthly = document.getElementById("calcMonthly");
  const calcTerm = document.getElementById("calcTerm");
  const calcGoal = document.getElementById("calcGoal");

  const ageValue = document.getElementById("ageValue");
  const monthlyValue = document.getElementById("monthlyValue");
  const termValue = document.getElementById("termValue");

  const primaryResultLabel = document.getElementById("primaryResultLabel");
  const secondaryResultLabel = document.getElementById("secondaryResultLabel");
  const totalInvestedEl = document.getElementById("totalInvested");
  const estimatedBenefitEl = document.getElementById("estimatedBenefit");
  const recommendedCoverEl = document.getElementById("recommendedCover");
  const annualCommitmentEl = document.getElementById("annualCommitment");
  const applyEstimateBtn = document.getElementById("applyEstimateBtn");

  function formatINR(amount) {
    return "₹" + Math.round(amount).toLocaleString("en-IN");
  }

  function formatCompactINR(amount) {
    if (amount >= 10000000) {
      return "₹" + (amount / 10000000).toFixed(2).replace(/\.00$/, "") + " Cr";
    }
    if (amount >= 100000) {
      return "₹" + (amount / 100000).toFixed(1).replace(/\.0$/, "") + "L";
    }
    return formatINR(amount);
  }

  function updateEstimator() {
    if (!calcAge || !calcMonthly || !calcTerm || !calcGoal) return;

    const age = Number(calcAge.value);
    const monthly = Number(calcMonthly.value);
    const term = Number(calcTerm.value);
    const goal = calcGoal.value;

    ageValue.textContent = `${age} Years`;
    monthlyValue.textContent = `${formatINR(monthly)} / mo`;
    termValue.textContent = `${term} Years`;

    const annual = monthly * 12;
    const totalPaid = annual * term;
    annualCommitmentEl.textContent = `${formatINR(annual)} / yr`;

    // Recommended minimum life cover heuristic based on monthly budget & age factor
    const coverFactor = age <= 35 ? 180 : age <= 45 ? 140 : 100;
    const recommendedCover = Math.max(2500000, Math.round((monthly * coverFactor) / 500000) * 500000);
    recommendedCoverEl.textContent = formatINR(recommendedCover);

    if (goal === "term") {
      // Pure protection illustrative cover estimate
      const ageMultiplier = age <= 30 ? 2200 : age <= 40 ? 1500 : age <= 50 ? 950 : 600;
      const estimatedTermCover = Math.round((monthly * ageMultiplier) / 500000) * 500000;

      primaryResultLabel.textContent = "Approx. Annual Term Premium";
      totalInvestedEl.textContent = formatINR(annual);
      secondaryResultLabel.textContent = "Illustrative Pure Life Cover Range";
      estimatedBenefitEl.textContent = `${formatCompactINR(estimatedTermCover * 0.85)} – ${formatCompactINR(estimatedTermCover * 1.15)}`;
    } else {
      // Illustrative compound savings range (~5.5% to ~7.5% annualized equivalent for planning)
      const calcFV = (rate) => {
        const r = rate / 12;
        const n = term * 12;
        return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
      };

      const lowMaturity = calcFV(0.055);
      const highMaturity = calcFV(0.072);

      primaryResultLabel.textContent = "Total Capital Invested";
      totalInvestedEl.textContent = formatINR(totalPaid);

      if (goal === "retirement") {
        secondaryResultLabel.textContent = "Illustrative Retirement Corpus Range";
      } else if (goal === "child") {
        secondaryResultLabel.textContent = "Illustrative Education Fund Range";
      } else {
        secondaryResultLabel.textContent = "Illustrative Maturity Value Range";
      }

      estimatedBenefitEl.textContent = `${formatCompactINR(lowMaturity)} – ${formatCompactINR(highMaturity)}`;
    }
  }

  [calcAge, calcMonthly, calcTerm, calcGoal].forEach((input) => {
    if (input) {
      input.addEventListener("input", updateEstimator);
      input.addEventListener("change", updateEstimator);
    }
  });
  updateEstimator();

  // Apply estimator details into the consultation form
  if (applyEstimateBtn) {
    applyEstimateBtn.addEventListener("click", () => {
      const ageInput = document.getElementById("leadAge");
      const notesInput = document.getElementById("leadNotes");

      const goalMap = {
        savings: "Endowment & Whole Life (715 / 736 / 745 / 771)",
        term: "Term Life Insurance (954 / 876 / 887)",
        child: "Child Plans (Amritbaal 774 / Jeevan Tarun 734)",
        retirement: "Pension & Annuity (857 / 758 / 879)",
      };

      if (ageInput && calcAge) {
        ageInput.value = calcAge.value;
      }
      if (leadPlanSelect && calcGoal) {
        leadPlanSelect.value = goalMap[calcGoal.value] || "General Guidance";
      }
      if (notesInput && calcMonthly && calcTerm) {
        notesInput.value = `Looking for a ${calcTerm.value}-year plan around ${formatINR(Number(calcMonthly.value))}/month (Age ${calcAge.value}). Please share official LIC illustration.`;
      }
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
      }
      if (leadNameInput) {
        setTimeout(() => leadNameInput.focus(), 450);
      }
      showToast("Estimate applied to consultation form!");
    });
  }

  // FAQ Accordion
  const faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach((item) => {
    const questionBtn = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");

    if (!questionBtn || !answer) return;

    questionBtn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      faqItems.forEach((other) => {
        other.classList.remove("open");
        const otherBtn = other.querySelector(".faq-question");
        const otherAns = other.querySelector(".faq-answer");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        if (otherAns) otherAns.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("open");
        questionBtn.setAttribute("aria-expanded", "true");
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });

  // Consultation Form Handling
  const consultationForm = document.getElementById("consultationForm");
  const formStatus = document.getElementById("formStatus");
  const sendWhatsappBtn = document.getElementById("sendWhatsappBtn");

  function getValidatedFormData() {
    const name = document.getElementById("leadName")?.value.trim() || "";
    const phone = document.getElementById("leadPhone")?.value.trim() || "";
    const age = document.getElementById("leadAge")?.value.trim() || "";
    const city = document.getElementById("leadCity")?.value.trim() || "";
    const plan = document.getElementById("leadPlan")?.value || "General Guidance";
    const notes = document.getElementById("leadNotes")?.value.trim() || "";

    const digitsOnly = phone.replace(/\D/g, "");
    if (!name) {
      return { error: "Please enter your full name." };
    }
    if (digitsOnly.length < 10) {
      return { error: "Please enter a valid 10-digit phone or WhatsApp number." };
    }

    return { name, phone, age, city, plan, notes };
  }

  if (consultationForm && formStatus) {
    consultationForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = getValidatedFormData();
      if (data.error) {
        formStatus.textContent = data.error;
        formStatus.className = "form-status error";
        return;
      }

      const submitBtn = consultationForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }
      formStatus.textContent = "";

      try {
        const resp = await fetch(`https://formsubmit.co/ajax/${ADVISOR_EMAIL}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            _subject: `New LIC Consultation Request — ${data.name}`,
            Name: data.name,
            Phone: data.phone,
            Age: data.age || "Not specified",
            City: data.city || "Not specified",
            Interested_Plan: data.plan,
            Message: data.notes || "Callback requested",
          }),
        });

        const result = await resp.json().catch(() => ({}));
        if (resp.ok && (result.success === "true" || result.success === true)) {
          formStatus.textContent = `Thank you, ${data.name}! Your request for "${data.plan}" has been sent to S. R. Gupta. You can also message on WhatsApp for an instant reply.`;
          formStatus.className = "form-status success";
          consultationForm.reset();
        } else {
          throw new Error(result.message || "Email delivery pending activation.");
        }
      } catch {
        formStatus.textContent = `Thank you, ${data.name}! Your request for "${data.plan}" is ready—click "Send Details via WhatsApp" for instant delivery to S. R. Gupta.`;
        formStatus.className = "form-status success";
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Request Free Callback";
        }
      }
    });
  }

  if (sendWhatsappBtn && formStatus) {
    sendWhatsappBtn.addEventListener("click", () => {
      const data = getValidatedFormData();
      if (data.error) {
        formStatus.textContent = data.error;
        formStatus.className = "form-status error";
        return;
      }

      const lines = [
        "Hello, I would like an LIC policy consultation:",
        `Name: ${data.name}`,
        `Phone: ${data.phone}`,
        data.age ? `Age: ${data.age}` : null,
        data.city ? `City: ${data.city}` : null,
        `Interest: ${data.plan}`,
        data.notes ? `Notes: ${data.notes}` : null,
      ].filter(Boolean);

      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
      window.open(url, "_blank", "noopener,noreferrer");

      formStatus.textContent = "Opening WhatsApp with your consultation details...";
      formStatus.className = "form-status success";
    });
  }
});
