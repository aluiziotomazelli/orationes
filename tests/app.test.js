import { describe, it, expect, beforeEach } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

const htmlPath = path.resolve(__dirname, '../index.html');
const prayersDir = path.resolve(__dirname, '../data/prayers');
const appJsPath = path.resolve(__dirname, '../app.js');

function createTestEnvironment(initialHash = '') {
  const html = fs.readFileSync(htmlPath, 'utf-8');
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    url: `http://localhost/#${initialHash}`
  });

  const { window } = dom;

  // Mock matchMedia for JSDOM
  window.matchMedia = window.matchMedia || function(query) {
    return {
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false
    };
  };

  // Mock scrollTo for JSDOM
  window.scrollTo = () => {};

  // Execute all prayer data scripts in window context
  const prayerFiles = fs.readdirSync(prayersDir).filter(f => f.endsWith('.js'));
  prayerFiles.forEach(file => {
    window.eval(fs.readFileSync(path.join(prayersDir, file), 'utf-8'));
  });
  window.eval(fs.readFileSync(appJsPath, 'utf-8'));

  // Trigger DOMContentLoaded
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

  return { dom, window, document: window.document };
}

describe('Orationes App Engine (app.js)', () => {

  describe('Home View & Initialization', () => {
    it('should display home view and hide prayer view by default', () => {
      const { document } = createTestEnvironment();
      const homeView = document.getElementById('homeView');
      const prayerView = document.getElementById('prayerView');
      const navBrand = document.getElementById('navBrand');

      expect(homeView.style.display).toBe('block');
      expect(prayerView.style.display).toBe('none');
      expect(navBrand.textContent).toBe('Orationes');
    });
  });

  describe('Font Sizing', () => {
    it('should adjust font size up and down within limits (12px - 24px)', () => {
      const { window, document } = createTestEnvironment();

      // Default is 15px
      expect(document.documentElement.style.getPropertyValue('--font-size')).toBe('15px');

      // Increase font
      window.adjustFont(1);
      expect(document.documentElement.style.getPropertyValue('--font-size')).toBe('16px');
      expect(window.localStorage.getItem('orationes_font_size')).toBe('16');

      // Try decreasing below minimum (12px)
      window.adjustFont(-10);
      expect(document.documentElement.style.getPropertyValue('--font-size')).toBe('12px');

      // Try increasing above maximum (24px)
      window.adjustFont(50);
      expect(document.documentElement.style.getPropertyValue('--font-size')).toBe('24px');
    });
  });

  describe('Theme 3-State Cycle', () => {
    it('should cycle through Auto -> Dark -> Light -> Auto', () => {
      const { window, document } = createTestEnvironment();
      const themeBtn = document.getElementById('themeBtn');

      // Initial state: auto
      expect(document.documentElement.getAttribute('data-theme')).toBeNull();
      expect(themeBtn.textContent).toBe('🌓');

      // 1. Auto -> Dark
      window.toggleTheme();
      expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
      expect(themeBtn.textContent).toBe('🌙');
      expect(window.localStorage.getItem('orationes_theme')).toBe('dark');

      // 2. Dark -> Light
      window.toggleTheme();
      expect(document.documentElement.getAttribute('data-theme')).toBe('light');
      expect(themeBtn.textContent).toBe('☀️');
      expect(window.localStorage.getItem('orationes_theme')).toBe('light');

      // 3. Light -> Auto
      window.toggleTheme();
      expect(document.documentElement.getAttribute('data-theme')).toBeNull();
      expect(themeBtn.textContent).toBe('🌓');
      expect(window.localStorage.getItem('orationes_theme')).toBeNull();
    });
  });

  describe('Routing & Prayer Rendering', () => {
    it('should load and render Angelus correctly', () => {
      const { window, document } = createTestEnvironment('angelus');

      const homeView = document.getElementById('homeView');
      const prayerView = document.getElementById('prayerView');
      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(homeView.style.display).toBe('none');
      expect(prayerView.style.display).toBe('block');
      expect(prayerTitle.textContent).toContain('Angelus Dómini');
      expect(prayerFooter.innerHTML).toContain('Breviarium Romanum');
      expect(prayerBody.querySelectorAll('tr').length).toBeGreaterThan(0);
    });

    it('should load and render Completorium correctly', () => {
      const { window, document } = createTestEnvironment('completorium');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');

      expect(prayerTitle.textContent).toContain('Ad Completorium');
      expect(prayerFooter.innerHTML).toContain('Divinum Officium');
    });

    it('should load and render Pater Noster correctly', () => {
      const { window, document } = createTestEnvironment('pater_noster');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Pater Noster');
      expect(prayerFooter.innerHTML).toContain('Missale Romanum');
      expect(prayerBody.querySelectorAll('tr').length).toBe(10);
    });

    it('should load and render Gloria Patri correctly', () => {
      const { window, document } = createTestEnvironment('gloria_patri');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Glória Patri');
      expect(prayerFooter.innerHTML).toContain('Breviarium Romanum');
      expect(prayerBody.querySelectorAll('tr').length).toBe(2);
    });

    it('should load and render Ave Maria correctly', () => {
      const { window, document } = createTestEnvironment('ave_maria');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Ave María');
      expect(prayerFooter.innerHTML).toContain('Biblia Sacra');
      expect(prayerBody.querySelectorAll('tr').length).toBe(6);
    });

    it('should load and render Credo correctly', () => {
      const { window, document } = createTestEnvironment('credo');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Sýmbolum Apostolórum');
      expect(prayerFooter.innerHTML).toContain('Breviarium Romanum');
      expect(prayerBody.querySelectorAll('tr').length).toBe(12);
    });

    it('should load and render Credo Nicaenum correctly', () => {
      const { window, document } = createTestEnvironment('credo_nicaenum');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Sýmbolum Nicænum');
      expect(prayerFooter.innerHTML).toContain('Missale Romanum');
      expect(prayerBody.querySelectorAll('tr').length).toBeGreaterThan(15);
    });

    it('should load and render Salve Regina correctly', () => {
      const { window, document } = createTestEnvironment('salve_regina');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Salve Regína');
      expect(prayerFooter.innerHTML).toContain('Breviarium Romanum');
      expect(prayerBody.querySelectorAll('tr').length).toBeGreaterThan(0);
    });

    it('should load and render Oratio Fatimae correctly', () => {
      const { window, document } = createTestEnvironment('oratio_fatimae');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Orátio Fátimæ');
      expect(prayerFooter.innerHTML).toContain('Apparitiones Fátimæ');
      expect(prayerBody.querySelectorAll('tr').length).toBe(4);
    });

    it('should load and render Rosarium correctly with links', () => {
      const { window, document } = createTestEnvironment('rosarium');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Sanctíssimum Rosárium');
      expect(prayerFooter.innerHTML).toContain('Secretum Rosarii');
      expect(prayerBody.querySelectorAll('tr').length).toBeGreaterThan(50);
      expect(prayerBody.innerHTML).toContain('href="#pater_noster"');
      expect(prayerBody.innerHTML).toContain('href="#ave_maria"');
    });

    it('should load and render Actus Virtutum correctly', () => {
      const { window, document } = createTestEnvironment('actus_virtutum');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Actus Virtútum');
      expect(prayerFooter.innerHTML).toContain('Thomas a Kempis');
      expect(prayerBody.querySelectorAll('tr').length).toBeGreaterThan(15);
    });

    it('should load and render Veni Sancte Spiritus correctly', () => {
      const { window, document } = createTestEnvironment('veni_sancte_spiritus');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Veni, Sancte Spíritus');
      expect(prayerFooter.innerHTML).toContain('Breviarium Romanum');
      expect(prayerBody.querySelectorAll('tr').length).toBeGreaterThan(0);
    });

    it('should load and render Sancte Michael Archangele correctly', () => {
      const { window, document } = createTestEnvironment('sancte_michael_archangele');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Sancte Míchael Archángele');
      expect(prayerFooter.innerHTML).toContain('Preces Leoninæ');
      expect(prayerBody.querySelectorAll('tr').length).toBe(2);
    });

    it('should load and render Ordo Missae (Asperges) correctly', () => {
      const { window, document } = createTestEnvironment('ordo_missae');

      const prayerTitle = document.getElementById('prayerTitle');
      const prayerFooter = document.getElementById('prayerFooter');
      const prayerBody = document.getElementById('prayerBody');

      expect(prayerTitle.textContent).toContain('Ordo Missæ');
      expect(prayerFooter.innerHTML).toContain('Missale Romanum (1962)');
      expect(prayerBody.querySelector('.liturgical-note')).not.toBeNull();
      expect(prayerBody.textContent).toContain('Aspérges me');
      expect(prayerBody.textContent).toContain('Vidi aquam');
    });

    it('should toggle single-column Latin mode when language is set to none', () => {
      const { window, document } = createTestEnvironment('angelus');

      expect(document.body.classList.contains('single-col')).toBe(false);

      window.changeLanguage('none');
      expect(document.body.classList.contains('single-col')).toBe(true);

      window.changeLanguage('pt');
      expect(document.body.classList.contains('single-col')).toBe(false);
    });

    it('should render note items across full width and respect language mode', () => {
      const { window, document } = createTestEnvironment();

      window.ORATIONES_DATA.test_note = {
        id: 'test_note',
        title: { la: 'Test', pt: 'Teste' },
        availableLangs: [{ code: 'pt', label: 'Português' }],
        items: [
          {
            type: 'note',
            text: { pt: 'Nota explicativa em português.' }
          },
          {
            type: 'prayer',
            text: { la: 'Orémus.', pt: 'Oremos.' }
          }
        ]
      };

      window.location.hash = '#test_note';
      window.dispatchEvent(new window.HashChangeEvent('hashchange'));

      const prayerBody = document.getElementById('prayerBody');
      const noteEl = prayerBody.querySelector('.liturgical-note');
      expect(noteEl).not.toBeNull();
      expect(noteEl.textContent).toBe('Nota explicativa em português.');
      expect(noteEl.closest('td').getAttribute('colspan')).toBe('2');

      // In Latin-only mode without 'la' text on the note, the note row is omitted
      window.changeLanguage('none');
      expect(prayerBody.querySelector('.liturgical-note')).toBeNull();
    });
  });

});
