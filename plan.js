/* Plan domyślny – przeniesiony z pliku gym_plan.xlsx (3-dniowy PUSH / FBW / PULL).
   unit: 'kg' | 'hantel' (kg na hantel) | 'noga' (kg na nogę) | 'bw' (masa ciała)
   group: ćwiczenia stojące obok siebie z tą samą literą tworzą serię łączoną. */
window.DEFAULT_PLAN = {
  days: [
    {
      id: 'push', name: 'Push', weekday: 1,
      exercises: [
        { id: 'push-1', name: 'Wyciskanie hantli na ławce ustawionej skośnie (30 stopni)', sets: 4, repMin: 6, repMax: 8, tempo: '2/0/X/1', rest: 120, unit: 'hantel', startWeight: 15, increment: 2.5, group: '', video: 'https://youtu.be/mlgzo_tiHPc', notes: '' },
        { id: 'push-2', name: 'Rozpiętki z wykorzystaniem wyciągów bramy', sets: 2, repMin: 10, repMax: 12, tempo: '2/0/X/1', rest: 120, unit: 'kg', startWeight: 27.5, increment: 2.5, group: '', video: 'https://youtu.be/9q4WmoO0Zik', notes: '' },
        { id: 'push-3', name: 'Leg press machine', sets: 3, repMin: 6, repMax: 8, tempo: '2/0/X/0', rest: 180, unit: 'kg', startWeight: 100, increment: 2.5, group: '', video: 'https://www.youtube.com/shorts/ahaJTts1f3s', notes: '' },
        { id: 'push-4', name: 'Wyprosty nóg na maszynie jednonóż', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/1', rest: 120, unit: 'noga', startWeight: 30, increment: 2.5, group: '', video: 'https://www.youtube.com/watch?v=82IuSLk5zNc', notes: 'Powtórzenia na każdą nogę.' },
        { id: 'push-5a', name: 'Facepull rotation', sets: 3, repMin: 12, repMax: 12, tempo: '2/0/X/1', rest: 0, unit: 'kg', startWeight: 20, increment: 2.5, group: 'A', video: 'https://youtu.be/1YvizCRvwQQ', notes: '' },
        { id: 'push-5b', name: 'Wznosy hantli do boku', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/0', rest: 120, unit: 'hantel', startWeight: 7.5, increment: 2.5, group: 'A', video: 'https://www.youtube.com/watch?v=RZCz5_WK4es', notes: '' },
        { id: 'push-6', name: 'Wyciskanie francuskie hantli', sets: 3, repMin: 6, repMax: 8, tempo: '2/0/X/0', rest: 120, unit: 'hantel', startWeight: 7.5, increment: 2.5, group: '', video: 'https://youtu.be/4dAWfMpodFU', notes: '' },
        { id: 'push-7', name: 'Allahy na wyciągu górnym', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/0', rest: 120, unit: 'kg', startWeight: 25, increment: 2.5, group: '', video: 'https://www.youtube.com/shorts/hph0qDyyk2I', notes: '' }
      ]
    },
    {
      id: 'fbw', name: 'Full Body', weekday: 3,
      exercises: [
        { id: 'fbw-1', name: 'Przysiad ze sztangą', sets: 3, repMin: 6, repMax: 8, tempo: '2/0/X/0', rest: 180, unit: 'kg', startWeight: 50, increment: 2.5, group: '', video: 'https://www.youtube.com/watch?v=XW5tVQ9hOzc', notes: '' },
        { id: 'fbw-2', name: 'Negatywne podciąganie na drążku podchwytem lub podciąganie podchwytem', sets: 3, repMin: 4, repMax: 8, tempo: '2/0/X/0', rest: 120, unit: 'bw', startWeight: null, increment: 2.5, group: '', video: 'https://www.tiktok.com/@piotr.hajduk/video/7112482225953836293', notes: 'Wariant 1: 3 serie negatywów po 4–8 powtórzeń. Wariant 2: 3 serie podciągania na maksymalną liczbę powtórzeń.' },
        { id: 'fbw-3', name: 'Wyciskanie sztangi na ławce poziomej', sets: 3, repMin: 6, repMax: 8, tempo: '2/0/X/1', rest: 120, unit: 'kg', startWeight: 40, increment: 2.5, group: '', video: 'https://youtu.be/3M8UdRQjPfs', notes: '' },
        { id: 'fbw-4', name: 'Przyciąganie szerokiego chwytu wyciągu poziomego (nachwyt)', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/1', rest: 120, unit: 'kg', startWeight: 45, increment: 2.5, group: '', video: 'https://youtu.be/x-eNOmDdegE', notes: '' },
        { id: 'fbw-5', name: 'Wyciskanie hantli nad głowę w płaszczyźnie łopatki', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/1', rest: 120, unit: 'kg', startWeight: 15, increment: 2.5, group: '', video: 'https://www.youtube.com/watch?v=weAn6XRA358', notes: '' },
        { id: 'fbw-6a', name: 'Unilateralne prostowanie stawu łokciowego z linką wyciągu górnego', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/1', rest: 0, unit: 'kg', startWeight: null, increment: 2.5, group: 'A', video: 'https://youtu.be/wuqrLueQFm0', notes: '' },
        { id: 'fbw-6b', name: 'Uginanie stawu łokciowego w chwycie młotkowym w oparciu o ławkę', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/1', rest: 120, unit: 'kg', startWeight: null, increment: 2.5, group: 'A', video: 'https://youtu.be/5jVe8R6vRio', notes: '' },
        { id: 'fbw-7', name: 'Wspięcia na palce na maszynie leg press', sets: 4, repMin: 8, repMax: 10, tempo: '2/0/X/0', rest: 120, unit: 'kg', startWeight: null, increment: 2.5, group: '', video: 'https://www.youtube.com/watch?v=XdtWVYFVhGU', notes: '' }
      ]
    },
    {
      id: 'pull', name: 'Pull', weekday: 5,
      exercises: [
        { id: 'pull-1', name: 'Rumuński martwy ciąg z hantlami', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/0', rest: 180, unit: 'kg', startWeight: 50, increment: 2.5, group: '', video: 'https://www.youtube.com/watch?v=KCb97iPJsC0', notes: '' },
        { id: 'pull-2', name: 'Focze wiosłowanie hantlami (chwyt neutralny)', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/1', rest: 120, unit: 'kg', startWeight: 30, increment: 2.5, group: '', video: 'https://youtu.be/Vt5ER-K45Hk', notes: '' },
        { id: 'pull-3', name: 'Ściąganie drążka wyciągu górnego', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/0', rest: 120, unit: 'kg', startWeight: 50, increment: 2.5, group: '', video: 'https://youtu.be/CCEcySjYTGE', notes: '' },
        { id: 'pull-4', name: 'Uginanie stawu kolanowego na maszynie siedząc lub leżąc', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/1', rest: 120, unit: 'kg', startWeight: 37.5, increment: 2.5, group: '', video: 'https://www.youtube.com/watch?v=zjguJWZKr_Y', notes: '' },
        { id: 'pull-5', name: 'Uginanie stawu łokciowego ze sztangą prostą lub łamaną', sets: 3, repMin: 8, repMax: 10, tempo: '2/0/X/0', rest: 120, unit: 'kg', startWeight: 25, increment: 2.5, group: '', video: 'https://youtu.be/tkewaHzYbuc', notes: '' },
        { id: 'pull-6', name: 'Uginanie stawu łokciowego z hantlem na modlitewniku', sets: 2, repMin: 8, repMax: 10, tempo: '2/0/X/0', rest: 120, unit: 'kg', startWeight: 10, increment: 2.5, group: '', video: 'https://youtu.be/x2j8sXYoqlw', notes: '' },
        { id: 'pull-7', name: 'Stability Ball Rollout', sets: 3, repMin: 10, repMax: 12, tempo: '2/0/X/0', rest: 120, unit: 'bw', startWeight: null, increment: 2.5, group: '', video: 'https://youtu.be/gsjC2wxY-Zo', notes: '' }
      ]
    }
  ]
};
