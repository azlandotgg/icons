// Lettering on a 100-unit baseline, with the library's bot as the dot over the i.
const a =
  'M3 52C4 36 16 28 36 28C56 28 66 37 66 55V100H47V90C43 98 34 102 23 102C9 102 0 94 0 81C0 67 10 61 28 59L47 57V54C47 46 43 42 35 42C27 42 23 46 21 52ZM47 69L33 71C24 72 19 75 19 81C19 86 23 89 30 89C40 89 47 83 47 74Z';
const n = 'M0 30H19V41C23 32 32 28 42 28C57 28 66 38 66 55V100H47V60C47 50 42 44 34 44C25 44 19 51 19 61V100H0Z';
export const wordmarkPaths = [
  <path key="a" d={a} />,
  <path key="z" transform="translate(72)" d="M0 30H60V44L24 85H61V100H-1V86L36 45H0Z" />,
  <path key="l" d="M140 4H159V100H140Z" />,
  <path key="A" transform="translate(166)" d={a} />,
  <path key="n" transform="translate(240)" d={n} />,
  <path key="/" d="M318.34 100L349 1H366L335.34 100Z" />,
  <path key="i" d="M373 30H392V100H373Z" />,
  <path
    key="c"
    transform="translate(399)"
    d="M69 57H51C50 48 44 43 36 43C26 43 20 51 20 65C20 79 26 87 36 87C44 87 50 82 51 73H69C67 91 55 102 35 102C14 102 0 87 0 65C0 43 14 28 35 28C55 28 67 39 69 57Z"
  />,
  <path
    key="o"
    transform="translate(471)"
    d="M36 28C58 28 72 43 72 65C72 87 58 102 36 102C14 102 0 87 0 65C0 43 14 28 36 28ZM36 43C26 43 20 51 20 65C20 79 26 87 36 87C46 87 52 79 52 65C52 51 46 43 36 43Z"
  />,
  <path key="N" transform="translate(549)" d={n} />,
  <path
    key="s"
    transform="translate(620)"
    d="M63 51H45C44 45 39 41 31 41C24 41 19 44 19 49C19 53 24 55 33 56L43 58C58 61 65 67 65 79C65 93 52 102 32 102C12 102 1 94 0 78H18C19 85 25 89 33 89C41 89 46 86 46 81C46 76 42 74 33 72L22 70C8 69 1 62 1 51C1 37 14 28 32 28C51 28 62 36 63 51Z"
  />,
];
