/* ==========================================================================
   CLINIC PREMIUM SITE - SCRIPT LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const body = document.body;
  const header = document.querySelector('header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const bookingForm = document.getElementById('clinicBookingForm');
  const formSuccess = document.getElementById('bookingSuccess');
  const professionalSelect = document.getElementById('bookingProfessional');
  const serviceSelect = document.getElementById('bookingService');
  const bookButtons = document.querySelectorAll('.book-doctor-btn');
  
  /* ==========================================================================
     1. SCROLL ACTIONS (HEADER SHRINK)
     ========================================================================== */
  const handleScroll = () => {
    if (window.scrollY > 40) {
      body.classList.add('scrolled');
    } else {
      body.classList.remove('scrolled');
    }
  };
  
  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Initial call
  
  /* ==========================================================================
     2. MOBILE MENU TOGGLE
     ========================================================================== */
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
      // Prevent body scrolling when menu is active
      body.classList.toggle('no-scroll');
    });

    // Close menu when clicking nav links
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        navMenu.classList.remove('active');
        body.classList.remove('no-scroll');
      });
    });
  }

  /* ==========================================================================
     3. SMOOTH NAVIGATION SCROLL WITH OFFSET
     ========================================================================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        // Calculate offset (sticky header height)
        const headerOffset = body.classList.contains('scrolled') ? 70 : 90;
        const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
        const offsetPosition = elementPosition - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  /* ==========================================================================
     4. ACTIVE NAV LINK TRACKING (SCROLLSPY)
     ========================================================================== */
  const scrollSpyOptions = {
    root: null,
    rootMargin: '-30% 0px -60% 0px', // Trigger near middle of screen
    threshold: 0
  };

  const scrollSpyCallback = (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  };

  const observer = new IntersectionObserver(scrollSpyCallback, scrollSpyOptions);
  sections.forEach(section => observer.observe(section));

  /* ==========================================================================
     5. ABOUT US TABS SYSTEM
     ========================================================================== */
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      // Deactivate all buttons
      tabBtns.forEach(b => b.classList.remove('active'));
      // Hide all panes
      tabPanes.forEach(pane => pane.classList.remove('active'));

      // Activate clicked
      btn.classList.add('active');
      const targetPane = document.getElementById(targetTab);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  /* ==========================================================================
     6. ASSIGN DOCTOR TO FORM & SCROLL
     ========================================================================== */
  bookButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const doctorId = btn.getAttribute('data-doctor');
      
      if (professionalSelect && doctorId) {
        professionalSelect.value = doctorId;
        // Trigger change event to sync visual styling or submenus if needed
        professionalSelect.dispatchEvent(new Event('change'));
      }

      // Smooth scroll to booking section
      const bookingSection = document.getElementById('agendamento');
      if (bookingSection) {
        const headerOffset = body.classList.contains('scrolled') ? 70 : 90;
        const elementPosition = bookingSection.getBoundingClientRect().top + window.scrollY;
        const offsetPosition = elementPosition - headerOffset;
        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });

  /* ==========================================================================
     7. FORM INPUT AUTO-FORMATTING (TELEPHONE/WHATSAPP)
     ========================================================================== */
  const formatPhoneNumber = (value) => {
    if (!value) return value;
    const phoneNumber = value.replace(/[^\d]/g, '');
    const phoneNumberLength = phoneNumber.length;
    if (phoneNumberLength < 3) return phoneNumber;
    if (phoneNumberLength < 7) {
      return `(${phoneNumber.slice(0, 2)}) ${phoneNumber.slice(2)}`;
    }
    return `(${phoneNumber.slice(0, 2)}) ${phoneNumber.slice(2, 7)}-${phoneNumber.slice(7, 11)}`;
  };

  const phoneInputs = document.querySelectorAll('input[type="tel"]');
  phoneInputs.forEach(input => {
    input.addEventListener('input', (e) => {
      const formattedValue = formatPhoneNumber(e.target.value);
      e.target.value = formattedValue;
    });
  });

  /* ==========================================================================
     8. FORM VALIDATION & SUBMISSION FLOW
     ========================================================================== */
  if (bookingForm) {
    // Basic field validation function
    const validateField = (inputElement, condition) => {
      const errorSpan = inputElement.parentElement.querySelector('.error-message');
      if (condition) {
        inputElement.style.borderColor = 'rgba(220, 225, 230, 1)';
        if (errorSpan) errorSpan.style.display = 'none';
        return true;
      } else {
        inputElement.style.borderColor = 'red';
        if (errorSpan) errorSpan.style.display = 'block';
        return false;
      }
    };

    // Real-time validation listeners
    bookingForm.querySelectorAll('input, select, textarea').forEach(field => {
      field.addEventListener('blur', () => {
        if (field.hasAttribute('required')) {
          validateField(field, field.value.trim() !== '');
        }
      });
    });

    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let isFormValid = true;

      // Validate required elements
      const requiredFields = bookingForm.querySelectorAll('[required]');
      requiredFields.forEach(field => {
        const isValid = field.value.trim() !== '';
        if (!validateField(field, isValid)) {
          isFormValid = false;
        }
      });

      // Special format validation
      const emailField = document.getElementById('bookingEmail');
      if (emailField && emailField.value.trim() !== '') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isEmailValid = emailRegex.test(emailField.value.trim());
        if (!validateField(emailField, isEmailValid)) {
          isFormValid = false;
        }
      }

      const phoneField = document.getElementById('bookingPhone');
      if (phoneField && phoneField.value.trim() !== '') {
        const numbersOnly = phoneField.value.replace(/[^\d]/g, '');
        const isPhoneValid = numbersOnly.length >= 10;
        if (!validateField(phoneField, isPhoneValid)) {
          isFormValid = false;
        }
      }

      if (isFormValid) {
        // Collect Form Data
        const formData = new FormData(bookingForm);
        const bookingData = {
          name: formData.get('name'),
          phone: formData.get('phone'),
          whatsapp: formData.get('whatsapp'),
          email: formData.get('email'),
          professional: professionalSelect.options[professionalSelect.selectedIndex].text,
          service: serviceSelect.options[serviceSelect.selectedIndex].text,
          date: formData.get('date'),
          time: formData.get('time'),
          obs: formData.get('obs')
        };

        // Format Date for UI (YYYY-MM-DD -> DD/MM/YYYY)
        const dateParts = bookingData.date.split('-');
        const formattedDate = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}` : bookingData.date;

        // Populate Success Template
        const successDetails = document.getElementById('successDetails');
        if (successDetails) {
          successDetails.innerHTML = `
            <strong>Paciente:</strong> ${bookingData.name}<br>
            <strong>Profissional:</strong> ${bookingData.professional}<br>
            <strong>Serviço:</strong> ${bookingData.service}<br>
            <strong>Data e Hora:</strong> ${formattedDate} às ${bookingData.time}
          `;
        }

        // WhatsApp redirect button helper on success page
        const successWaBtn = document.getElementById('successWaBtn');
        if (successWaBtn) {
          const rawPhone = bookingData.whatsapp ? bookingData.whatsapp : bookingData.phone;
          const formattedRawPhone = rawPhone.replace(/[^\d]/g, '');
          const waMessage = `Olá! Realizei um agendamento no site para ${bookingData.name}.
Profissional: ${bookingData.professional}
Serviço: ${bookingData.service}
Data/Hora: ${formattedDate} às ${bookingData.time}.
Desejo confirmar o agendamento!`;

          successWaBtn.href = `https://wa.me/5511999999999?text=${encodeURIComponent(waMessage)}`;
        }

        // Animated transit to success
        bookingForm.style.opacity = '0';
        setTimeout(() => {
          bookingForm.style.display = 'none';
          formSuccess.style.display = 'block';
          
          // Scroll success card into view nicely
          const bookingSection = document.getElementById('agendamento');
          if (bookingSection) {
            const headerOffset = body.classList.contains('scrolled') ? 70 : 90;
            const elementPosition = bookingSection.getBoundingClientRect().top + window.scrollY;
            const offsetPosition = elementPosition - headerOffset;
            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth'
            });
          }
        }, 300);
      }
    });
  }

  /* ==========================================================================
     9. SCROLL REVEAL (INTERSECTION OBSERVER)
     ========================================================================== */
  const revealCallback = (entries, revealObserver) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        revealObserver.unobserve(entry.target); // Stop checking once revealed
      }
    });
  };

  const revealObserver = new IntersectionObserver(revealCallback, {
    root: null,
    rootMargin: '0px 0px -10% 0px', // Reveal slightly before the element enters viewport fully
    threshold: 0.1
  });

  const elementsToReveal = document.querySelectorAll('.reveal');
  elementsToReveal.forEach(el => revealObserver.observe(el));

  /* ==========================================================================
     10. LIGHT / DARK THEME TOGGLE
     ========================================================================== */
  const themeToggleBtn = document.getElementById('themeToggle');
  
  const setTheme = (themeName) => {
    if (themeName === 'dark') {
      body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
      if (themeToggleBtn) {
        themeToggleBtn.setAttribute('aria-label', 'Alternar para tema claro');
      }
    } else {
      body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
      if (themeToggleBtn) {
        themeToggleBtn.setAttribute('aria-label', 'Alternar para tema escuro');
      }
    }
  };

  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    setTheme(savedTheme);
  } else {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setTheme(prefersDark ? 'dark' : 'light');
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const isDark = body.classList.contains('dark-theme');
      setTheme(isDark ? 'light' : 'dark');
    });
  }
});
