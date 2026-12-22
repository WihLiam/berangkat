import { useId } from "react";

/*
 * Si berang digambar ulang sebagai vektor dari maskot asli (koordinatnya mengikuti gambar asli
 * yang diperbesar 3x), supaya lengan, mata, dan perlengkapannya bisa berganti-ganti.
 *
 * Tiap lengan ditulis [bahu, siku] dalam derajat. 0 = menggantung, positif = terangkat ke luar.
 * Pose memakai properti `transform`, gerak kecil terus-menerus memakai `rotate` di globals.css,
 * jadi keduanya bisa berjalan bersamaan.
 */
const POSES = {
  stand: { left: [0, 0], right: [0, 0] },
  fly: { left: [12, -8], right: [112, 22], hand: "fist", legs: [8, -10], head: -4 },
  dive: { left: [112, 22], right: [112, 22], hand: "fist", legs: [4, -4] },
  wave: { left: [8, -6], right: [78, 84], hand: "open", head: -4 },
  cheer: { left: [96, 52], right: [96, 52], hand: "open", legs: [10, 10] },
  hold: { left: [6, -4], right: [58, 82], hand: "fist", head: -4 },
  think: { left: [8, -4], right: [60, 72], hand: "fist", head: -8 },
  flail: { left: [100, 24], right: [66, 62], hand: "open", legs: [16, 14], head: 7 },
  sleep: { left: [2, -4], right: [2, -4], legs: [5, 5], head: 8 },
};

const VIEW = { full: "55 40 665 1185", head: "95 25 650 625", bust: "40 20 800 800" };

const HEAD = "M425 79C350 80 285 118 240 175C195 232 150 320 149 395C149 470 178 530 230 572C285 612 350 630 420 630C495 630 570 600 625 555C670 515 695 460 694 395C692 320 655 225 600 160C555 108 495 79 425 79Z";
const MUZZLE = "M420 482C400 520 356 527 326 518C290 506 272 470 278 434C286 410 330 402 380 400L465 400C515 404 550 412 557 437C566 475 545 512 505 523C474 529 440 520 420 482Z";
const FRAME = "M430 204C375 204 330 208 288 215C240 224 214 238 208 290C204 330 212 368 240 388C262 404 290 408 318 406C376 402 380 362 422 362C466 362 470 402 530 410C560 413 590 410 610 396C636 376 644 335 642 300C640 258 626 230 580 220C530 209 480 204 430 204Z";

export default function Berang({
  pose = "stand",
  eyes = "open",
  goggles = "on",
  gear,
  hold,
  crop = "full",
  flames = false,
  boostKey,
  waving = false,
  still = false, // untuk ukuran mini: tanpa gerak terus-menerus supaya halaman tetap ringan
  className = "",
  label,
}) {
  const id = useId();
  const url = (name) => `url(#${id}${name})`;
  const { left, right, hand = "fist", legs = [0, 0], head = 0 } = POSES[pose];
  const headOnly = crop === "head";

  const arm = (side, [shoulder, elbow]) => (
    <Arm
      key={side}
      side={side}
      shoulder={shoulder}
      elbow={elbow}
      waving={waving && side === "right"}
      hand={shoulder > 40 ? hand : "fist"}
      hold={side === "right" ? hold : undefined}
      glove={url("glove")}
    />
  );

  return (
    <svg
      viewBox={VIEW[crop]}
      className={`berang overflow-visible ${still ? "berang-still" : ""} ${className}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <Gradient id={`${id}fur`} stops={["#e2a130", "#c98524", "#a8621a"]} />
        <Gradient id={`${id}lens`} stops={["#dcaa5b", "#c98a37"]} />
        <Gradient id={`${id}muzzle`} stops={["#efd19d", "#bd966a"]} />
        <Gradient id={`${id}tail`} stops={["#8c4f18", "#b97c24"]} />
        <Gradient id={`${id}suit`} stops={["#fbfbfa", "#e4e5eb"]} />
        <Gradient id={`${id}tank`} stops={["#e4e6ee", "#b9bfd0"]} />
        <Gradient id={`${id}boot`} stops={["#f6f6f8", "#cfd3de"]} />
        <Gradient id={`${id}glove`} stops={["#c3c7d4", "#a4a9bb"]} />
        <Gradient id={`${id}panel`} stops={["#dde2ee", "#c0c9dc"]} />
        <Gradient id={`${id}flame`} stops={["#fffbea", "#ffe07a", "#ffb84700"]} />
        <Gradient id={`${id}glow`} stops={["#ffcf5a", "#ff9d2ecc", "#ff7a1a00"]} />
        <clipPath id={`${id}head`}>
          <path d={HEAD} />
        </clipPath>
        <clipPath id={`${id}eye`}>
          <ellipse cx="330" cy="336" rx="46" ry="58" />
        </clipPath>
      </defs>

      <g className={flames ? "rig rig-float" : "rig"}>
      {flames && (
        <g key={boostKey} className="boost">
          {[225, 600].map((x, index) => (
            <g key={x} transform={`translate(${x} 928) rotate(${index ? -3 : 3})`}>
              <g className="thrust">
                <g className="flame" style={{ animationDelay: `${index * -0.17}s` }}>
                  <path d="M-44 0C-60 180 -28 420 0 510C28 420 60 180 44 0Z" fill={url("glow")} />
                  <path d="M-30 0C-38 130 -18 300 0 370C18 300 38 130 30 0Z" fill={url("flame")} />
                </g>
              </g>
            </g>
          ))}
        </g>
      )}

      {!headOnly && (
        <>
          <g className="tail">
            <path d="M200 700C165 655 130 639 102 641C70 645 56 680 58 725C61 790 98 868 166 905L262 930Z" fill="#7a5518" />
            <path d="M200 706C165 664 134 650 108 652C80 656 70 688 72 728C76 786 108 852 170 890L250 910Z" fill={url("tail")} />
            <path d="M90 670C130 700 160 720 190 730M76 722C110 746 140 762 178 776M92 782C120 794 146 804 172 812M118 664C124 712 112 750 92 782M158 690C162 742 146 792 116 832" fill="none" stroke="#5f3d12" strokeWidth="5" strokeLinecap="round" />
          </g>
          <path d="M250 640H575V840H250Z" fill="#8f96ad" />
          {[0, 1].map((side) => (
            <g key={side} transform={side ? "translate(825 0) scale(-1 1)" : undefined}>
              <path d="M196 868H254L268 930H182Z" fill="#6b7386" />
              <path d="M182 918H268V930C268 938 182 938 182 930Z" fill="#4c546b" />
              <path d="M176 636C176 590 200 566 226 566C252 566 276 590 276 636V872H176Z" fill={url("tank")} />
              <path d="M192 640C192 606 204 588 218 582V872H192Z" fill="#fff" opacity="0.55" />
              <path d="M176 690H276V712H176ZM176 836H276V858H176Z" fill="#6b7386" />
            </g>
          ))}

          {[
            ["M268 900C268 980 282 1052 306 1114L385 1114L409 1000L412 900Z", "M300 1105C270 1095 240 1092 220 1097C190 1105 178 1135 181 1165C183 1185 188 1200 196 1206H381V1112Z", 334],
            ["M409 900L411 1000L431 1116L508 1116C535 1060 549 980 552 900Z", "M430 1112L424 1206L600 1215C616 1211 625 1190 626 1165C626 1130 610 1105 580 1102C555 1100 530 1105 508 1115Z", 482],
          ].map(([leg, boot, x], index) => (
            <g key={x} className={`limb leg ${index ? "leg-right" : ""}`} style={{ transform: `rotate(${index ? -Math.abs(legs[1]) * Math.sign(legs[0]) : legs[0]}deg)`, transformOrigin: `${x}px 930px` }}>
              <path d={boot} fill={url("boot")} />
              <path d={index ? "M626 1165C626 1130 610 1105 580 1102C556 1122 548 1160 556 1208L600 1213C616 1211 625 1190 626 1165Z" : "M181 1165C178 1135 190 1105 220 1097C246 1116 258 1158 252 1204H196C188 1200 183 1185 181 1165Z"} fill="#a9b0c4" />
              <path d={index ? "M424 1192L615 1200C611 1210 606 1214 600 1215L424 1206Z" : "M186 1192H381V1206H196C192 1204 189 1199 186 1192Z"} fill="#68768c" />
              <path d={index ? "M428 1108Q470 1132 511 1108L506 1122Q470 1142 430 1122Z" : "M302 1106Q345 1130 387 1106L384 1120Q345 1140 306 1118Z"} fill="#6b7386" />
              <path d={leg} fill={url("suit")} />
              {index === 1 && <path d="M552 900C549 980 535 1060 508 1116L484 1116C520 1050 532 970 532 900Z" fill="#9fa6b6" />}
              <path d={index ? "M418 1028H538L533 1046H421Z" : "M283 1028H402L398 1046H288Z"} fill="#6b7386" />
              <rect x={index ? 455 : 316} y="1024" width="38" height="26" rx="3" fill="#ccd2e0" />
            </g>
          ))}

          {arm("left", left)}
          {arm("right", right)}

          <path d="M290 625C258 690 240 790 266 900H555C584 790 572 690 540 625Z" fill={url("suit")} />
          <path d="M266 606L294 636L254 712ZM566 606L538 636L572 712Z" fill="#6f7b90" />
          <path d="M264 592Q412 700 568 592L548 636Q412 684 284 636Z" fill="#b3bccb" />
          <path d="M320 646L331 684M510 646L494 684M411 662V684M410 810V890" stroke="#a6acba" strokeWidth="3.5" />
          <path d="M317 758Q290 796 252 800" fill="none" stroke="#c4c8d4" strokeWidth="25" strokeLinecap="round" />
          <path d="M482 842Q520 862 572 850" fill="none" stroke="#c4c8d4" strokeWidth="20" strokeLinecap="round" />
          <circle cx="482" cy="840" r="17" fill="#a9afbf" />
          <rect x="318" y="688" width="182" height="126" rx="22" fill="#949db4" />
          <rect x="318" y="683" width="182" height="124" rx="22" fill={url("panel")} />
          <rect x="347" y="710" width="76" height="46" rx="7" fill="#d2643f" />
          <rect x="351" y="714" width="68" height="38" rx="4" fill="#26276f" />
          <circle cx="462" cy="729" r="20" fill="#7e879c" />
          <circle cx="462" cy="729" r="11" fill="#a3abbc" />
          <circle cx="462" cy="776" r="14" fill="#ee7434" />
          <rect x="345" y="771" width="22" height="14" rx="4" fill="#ee7434" />
          <path d="M376 775a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-14a4 4 0 0 1-4-4zM407 775a4 4 0 0 1 4-4h14a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4h-14a4 4 0 0 1-4-4z" fill="#98a0b2" />
          <circle cx="344" cy="843" r="18" fill="#9aa1b3" />
          <circle cx="344" cy="843" r="13" fill="#ee7434" />
          <path d="M264 886Q410 912 558 886L555 908Q410 934 267 908Z" fill="#6b7386" />
          <rect x="372" y="890" width="68" height="38" rx="4" fill="#c8cedc" />
        </>
      )}

      <g className="limb head" style={{ transform: `rotate(${head}deg)`, transformOrigin: "415px 600px" }}>
        <path d="M232 178C212 160 200 120 210 98C235 94 262 112 275 136L300 200Z" fill="#b57a24" />
        <path d="M234 168C222 150 214 128 220 112C236 114 252 130 262 146Z" fill="#7c4f1d" />
        <path d="M582 134C598 112 625 103 648 108C652 135 642 165 626 182L560 200Z" fill="#a9701f" />
        <path d="M592 144C606 124 624 116 638 118C640 138 632 158 622 170Z" fill="#7c4f1d" />
        <path d="M408 82C410 62 422 48 440 45C434 52 430 58 430 64C436 58 444 54 453 53C446 60 444 70 444 82Z" fill="#cf9029" />
        <path d="M152 402C132 408 120 428 124 456C128 450 132 446 137 445C136 460 140 474 150 484C152 474 158 466 170 462Z" fill="#a16a1d" />
        <path d="M690 400C700 412 704 424 703 434C710 436 716 446 716 468C708 460 702 458 698 460C700 474 696 488 690 497C684 488 676 484 660 484Z" fill="#7d551b" />
        <path d={HEAD} fill={url("fur")} />
        <path clipPath={url("head")} d="M590 140C640 210 672 300 672 392C670 500 580 590 420 632L720 660V140Z" fill="#7f581c" />
        <ellipse cx="252" cy="430" rx="50" ry="28" fill="#de4f2b" opacity="0.6" />
        <ellipse cx="596" cy="436" rx="50" ry="28" fill="#de4f2b" opacity="0.6" />

        <path d={MUZZLE} transform="translate(3 7)" fill="#8f6c42" />
        {eyes === "happy" || eyes === "wink" ? (
          <path d="M372 508C376 566 398 584 420 584C442 584 464 566 468 508Z" fill="#6a2323" />
        ) : null}
        {eyes === "wow" && <ellipse cx="420" cy="556" rx="24" ry="30" fill="#6a2323" />}
        <path d="M398 496H440L436 541H402Z" fill="#fbfafc" />
        <path d="M419 500V540" stroke="#cfd0dc" strokeWidth="2.5" />
        <path d={MUZZLE} fill={url("muzzle")} />
        <path d="M228 422Q280 420 310 436M222 470Q262 452 302 458M238 506Q272 480 312 476M610 428Q560 422 526 438M612 476Q570 456 532 460M596 516Q560 482 522 478" fill="none" stroke="#71401a" strokeWidth="3" strokeLinecap="round" />

        {goggles === "on" && <path d={FRAME} fill={url("lens")} />}
        <Eyes mood={eyes} clip={url("eye")} />
        {goggles === "on" && (
          <path d="M296 224L352 216L262 380L226 350ZM366 214L378 213L276 392L268 388ZM556 218L606 228L540 340L512 312ZM534 214L546 216L498 296L490 288Z" fill="#fff" opacity="0.2" />
        )}

        <path d="M421 398C452 398 468 412 468 433C468 456 450 467 421 467C392 467 374 456 374 433C374 412 390 398 421 398Z" fill="#3a2a18" />
        <path d="M388 424C392 410 408 403 428 404C420 412 402 412 394 426Z" fill="#c9a673" />

        {goggles !== "none" && (
          <g className="limb" style={{ transform: goggles === "up" ? "translate(20px, -112px) scale(0.95)" : "none" }}>
            <path d="M204 250C184 252 172 262 169 276L163 318L206 322ZM644 262C664 264 676 274 679 290L685 330L642 332Z" fill="#dfe5f3" />
            <path d="M165 304L163 318L206 322L205 300L196 312L188 298L180 312ZM683 316L685 330L642 332L643 308L652 322L660 306L668 322Z" fill="#7480aa" />
            {goggles === "up" && <path d={FRAME} fill="#8fb4e6" />}
            {goggles === "up" && <path d="M296 224L352 216L262 380L226 350ZM366 214L378 213L276 392L268 388Z" fill="#fff" opacity="0.4" />}
            <path d={FRAME} fill="none" stroke="#e9f0fb" strokeWidth="18" />
          </g>
        )}
        <Gear name={gear} />
      </g>

      </g>
    </svg>
  );
}

// Lapisan dari luar ke dalam: garis tepi, bayangan, lalu putih. Memberi kesan lengan yang bulat.
const SLEEVE = [["#8b94ab", 104], ["#9fa7bb", 97], ["#b4bac9", 74], ["#dfe2ea", 60], ["#f8f8fa", 50]];

/**
 * Lengan bersiku. Tiap lapisan warna digambar untuk lengan atas dan bawah sekaligus sebelum
 * lapisan berikutnya, sehingga sikunya menyatu tanpa garis sambungan di sudut mana pun.
 */
function Arm({ side, shoulder, elbow, waving, hand, hold, glove }) {
  const bones = (upper, lower) => (
    <g className="limb arm-upper" style={{ transform: `rotate(${shoulder}deg)`, transformOrigin: "258px 650px" }}>
      {upper}
      <g className={`limb arm-lower ${waving ? "waving" : ""}`} style={{ transform: `rotate(${elbow}deg)`, transformOrigin: "212px 766px" }}>
        {lower}
      </g>
    </g>
  );
  const line = { fill: "none", strokeLinecap: "round" };

  return (
    <g className={side === "right" ? "arm-right" : undefined} transform={side === "right" ? "translate(825 0) scale(-1 1)" : undefined}>
      {SLEEVE.map(([color, width]) => (
        <g key={color}>
          {bones(
            <path d="M258 650L212 766" stroke={color} strokeWidth={width} {...line} />,
            <path d="M212 766V852" stroke={color} strokeWidth={width} {...line} />,
          )}
        </g>
      ))}
      {bones(
        <path d="M190 752Q214 764 240 754" stroke="#c6cbd9" strokeWidth="4" {...line} />,
        <g transform="translate(212 884)">
          {hold && (
            <g transform={`translate(0 62) rotate(${-shoulder - elbow}) scale(${side === "right" ? -1 : 1} 1)`}>
              <Item name={hold} />
            </g>
          )}
          <Hand open={hand === "open"} glove={glove} />
          <path d="M-46 6H46V36C20 46 -20 46 -46 36Z" fill="#f6f7fa" />
          <path d="M-46 6H-34V39C-39 38 -43 37 -46 36ZM46 6H34V39C39 38 43 37 46 36Z" fill="#c9cedb" />
          <rect x="-26" y="14" width="52" height="20" rx="4" fill="#b1b8ca" />
          <path d="M-53 -10C-20 -2 20 -2 53 -10V8C20 16 -20 16 -53 8Z" fill="#69728a" />
          <path d="M-53 -10C-20 -2 20 -2 53 -10V-5C20 3 -20 3 -53 -5Z" fill="#8790a6" />
        </g>,
      )}
    </g>
  );
}

// Titik 0,0 di pergelangan, jari mengarah ke bawah. Jempol selalu di sisi badan.
function Hand({ open, glove }) {
  if (!open) {
    return (
      <g>
        <path d="M-46 30C-50 62 -40 96 -4 98C34 100 50 72 46 30Z" fill={glove} />
        <path d="M-46 30C-50 62 -40 96 -4 98C-28 88 -34 62 -30 30Z" fill="#fff" opacity="0.4" />
        <path d="M-14 72V94M10 73V95" stroke="#8a92a8" strokeWidth="4" strokeLinecap="round" />
        <path d="M42 44C56 54 52 78 30 78C14 78 10 66 18 60" fill="#cdd2df" stroke="#8a92a8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  }
  const fingers = "M-30 70L-39 118M-3 74V130M24 70L34 118M36 52L66 82";
  return (
    <g strokeLinecap="round">
      <path d={fingers} stroke="#8a92a8" strokeWidth="34" />
      <path d="M-46 28C-50 58 -46 88 -4 90C40 90 48 60 46 28Z" fill="#8a92a8" />
      <path d={fingers} stroke="#c3c9d7" strokeWidth="27" />
      <path d="M-42 28C-46 56 -42 84 -4 86C36 86 44 58 42 28Z" fill="#c3c9d7" />
      <path d="M-34 72L-41 112M-7 76V124M20 72L28 112" stroke="#e6e9f0" strokeWidth="11" />
      <path d="M-32 44C-34 62 -26 74 -8 76" fill="none" stroke="#e6e9f0" strokeWidth="11" />
    </g>
  );
}

function Gradient({ id, stops }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {stops.map((color, index) => (
        <stop key={color} offset={index / (stops.length - 1)} stopColor={color} />
      ))}
    </linearGradient>
  );
}

// Mata kanan adalah mata kiri yang digeser, jadi semua ekspresi cukup digambar sekali.
function Eyes({ mood, clip }) {
  const line = { fill: "none", stroke: "#33240f", strokeWidth: 13, strokeLinecap: "round", strokeLinejoin: "round" };
  const shapes = {
    happy: <path d="M290 352Q330 288 370 352" {...line} />,
    sleep: <path d="M290 338Q330 384 370 338" {...line} />,
    fast: null,
    dizzy: <path className="spin-eye" d="M330 336C338 330 346 340 338 348C326 358 310 344 316 328C324 306 356 308 362 332C368 366 332 386 304 368" {...line} strokeWidth="9" />,
  };

  const open = (small) => (
    <>
      <ellipse cx="330" cy="336" rx="46" ry="58" fill="#f2efee" />
      <g clipPath={clip}>
        <path d="M352 270C382 320 380 370 350 400H390V270Z" fill="#cfcbd2" />
        <g className="iris">
          <ellipse cx="330" cy="338" rx={small ? 20 : 37} ry={small ? 24 : 50} fill="#7d7a4b" />
          <ellipse cx="328" cy="346" rx={small ? 14 : 28} ry={small ? 17 : 42} fill="#2c2318" />
          <circle cx={small ? 336 : 346} cy={small ? 330 : 322} r={small ? 6 : 10} fill="#fff" />
          {!small && <ellipse cx="346" cy="374" rx="10" ry="5" fill="#fff" />}
        </g>
      </g>
      {mood === "focus" ? (
        <path d="M280 332V262H380V332Z" clipPath={clip} fill="#c98f42" />
      ) : (
        <ellipse className="eyelid" cx="330" cy="336" rx="48" ry="60" fill="#c98f42" />
      )}
    </>
  );

  const brow = mood === "wow" ? -16 : mood === "focus" ? 12 : 0;
  return [0, 188].map((x) => {
    let eye = shapes[mood];
    if (mood === "fast") eye = <path d={x ? "M364 306L306 338L364 366" : "M296 306L354 338L296 366"} {...line} />;
    if (mood === "wink" && x) eye = shapes.happy;
    return (
      <g key={x} transform={`translate(${x} ${x ? 4 : 0})`}>
        {eye ?? open(mood === "wow")}
        <path d="M317 252Q344 220 373 252Q344 244 317 252Z" transform={`translate(${x ? -14 : 0} ${brow})`} fill="#4b3d28" stroke="#4b3d28" strokeWidth="6" strokeLinejoin="round" />
      </g>
    );
  });
}

function Gear({ name }) {
  if (name === "headset" || name === "headphones") {
    const cup = name === "headset" ? "#1e1d4c" : "#f98f38";
    return (
      <g>
        <path d="M168 330C150 40 690 30 678 330" fill="none" stroke="#1e1d4c" strokeWidth="26" strokeLinecap="round" />
        <path d="M190 210C240 90 590 80 652 214" fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="8" strokeLinecap="round" />
        <rect x="118" y="290" width="68" height="132" rx="32" fill={cup} />
        <rect x="658" y="290" width="68" height="132" rx="32" fill={cup} />
        <rect x="130" y="312" width="20" height="88" rx="10" fill="#fff" opacity="0.35" />
        {name === "headset" && (
          <>
            <path d="M156 410C170 520 230 566 330 566" fill="none" stroke="#1e1d4c" strokeWidth="13" strokeLinecap="round" />
            <rect x="316" y="548" width="58" height="36" rx="18" fill="#f98f38" />
          </>
        )}
      </g>
    );
  }
  if (name === "nightcap") {
    return (
      <g>
        <path d="M214 190C290 20 520 -60 742 150C660 120 612 140 606 190Z" fill="#5c4fb3" />
        <path d="M300 96C360 50 420 26 480 24L450 178H350Z" fill="#8f83e0" />
        <path d="M206 204Q420 120 622 204" fill="none" stroke="#fff" strokeWidth="46" strokeLinecap="round" />
        <circle cx="742" cy="160" r="38" fill="#ffd65c" />
      </g>
    );
  }
  if (name === "helmet") {
    return (
      <g>
        <circle cx="420" cy="350" r="338" fill="#cfe2ff" fillOpacity="0.2" stroke="#f4f7ff" strokeWidth="16" />
        <path d="M150 250C180 160 250 96 330 74" fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="22" strokeLinecap="round" />
      </g>
    );
  }
  return null;
}

// Benda di tangan kanan. Titik 0,0 ada di kepalan.
function Item({ name }) {
  if (name === "flag") {
    return (
      <g>
        <path d="M0 90V-330" stroke="#e9ecf7" strokeWidth="16" strokeLinecap="round" />
        <path className="flag-cloth" d="M6 -326C70 -360 130 -290 206 -322V-190C130 -160 70 -226 6 -194Z" fill="#f98f38" />
        <path d="M106 -290l12 25 28 4-21 19 6 28-25-14-25 14 6-28-21-19 28-4z" fill="#fff" />
      </g>
    );
  }
  if (name === "lens") {
    return (
      <g transform="rotate(-24)">
        <path d="M0 40V-90" stroke="#1e1d4c" strokeWidth="34" strokeLinecap="round" />
        <circle cy="-190" r="98" fill="#bfe0ff" fillOpacity="0.55" stroke="#f98f38" strokeWidth="26" />
        <path d="M-56 -216C-46 -244 -20 -260 8 -258" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
      </g>
    );
  }
  if (name === "star") {
    return <path transform="translate(0 -120)" d="M0 -130L38 -46L130 -36L62 26L80 116L0 70L-80 116L-62 26L-130 -36L-38 -46Z" fill="#ffd65c" stroke="#f2a92c" strokeWidth="12" strokeLinejoin="round" />;
  }
  if (name === "pencil") {
    return (
      <g transform="rotate(26)">
        <path d="M-26 60V-200H26V60Z" fill="#f98f38" />
        <path d="M-26 60V92H26V60Z" fill="#ff7d66" />
        <path d="M-26 -200L0 -262L26 -200Z" fill="#f4dcae" />
        <path d="M-10 -238L0 -262L10 -238Z" fill="#1e1d4c" />
      </g>
    );
  }
  return null;
}
