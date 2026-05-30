import { useEffect, useMemo, useRef, useState } from "react";

const DISPLAY_NAME = "ملك";
const SITE_PASSWORD = "6752";
const START_DATE = "2025-08-05T00:00:00";
const SONG_SRC = "/el-shami.mp3";

function formatTime(value) {
  if (!Number.isFinite(value)) return "00:00";
  const total = Math.floor(value);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function TypingText({ text, speed = 35 }) {
  const [shown, setShown] = useState("");

  useEffect(() => {
    let i = 0;
    setShown("");

    const timer = setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) clearInterval(timer);
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed]);

  return <p className="typing-text">{shown}</p>;
}

export default function App() {
  const audioRef = useRef(null);

  const [password, setPassword] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [started, setStarted] = useState(false);
  const [error, setError] = useState("");
  const [showLoader, setShowLoader] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState({ current: 0, duration: 0 });

  const [counter, setCounter] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  const paragraphs = useMemo(
    () => [
      "يا توفي يا موكتي يا مامي يا بنتي يا أحلى وأغلى حاجة في حياتي ❤️✨",
      "بجد مهما حاولت أوصفلك اللي جوايا ناحيتك عمري ما هعرف أطلع حتى نص المشاعر اللي في قلبي ليكي، لأنك مش مجرد حبيبتي وخلاص، انتي بقيتي روحي وونس أيامي والحاجة الوحيدة اللي لما الدنيا كلها تبقى تقيلة عليا ألاقي نفسي برتاح لمجرد إني أكلمك أو أسمع صوتك أو حتى أشوف رسالة منك تطمني بيها عليا 🥺❤️",
      "انتي بقيتي بالنسبالي أمان بطريقة عمري ما حسيتها مع حد قبل كده، بقيتي الشخص اللي لما أكون مخنوق أو تعبان أو الدنيا ماشية معايا بالعكس ألاقي نفسي تلقائي عايز أجري عليكي وأحكيلك كل حاجة، عشان عارف إنك الوحيدة اللي هتفهميني من غير ما أشرح كتير، والوحيدة اللي هتحسسني إن مهما حصل أنا لسه بخير طول ما انتي موجودة في حياتي 🤍✨",
      "أنا بحبك أوي يا ملك، وبحب كل تفصيلة فيكي بطريقة يمكن انتي نفسك متتخيليهاش. بحب ضحكتك اللي بتخليني أنسى أي زعل، وبحب صوتك اللي أول ما بسمعه بحس إن قلبي هدي، وبحب خوفك عليا واهتمامك بيا وسؤالك الدائم عني حتى لو كنتي زعلانة مني، وبحب طريقتك لما تدلعي عليا وتحسسيني إني أهم شخص في الدنيا بالنسبالك ❤️",
      "وبحب غيرتك عليا أوي، يمكن أكتر حاجة بحبها فيكي هي غيرتك، لأن الغيرة دي بتأكدلي إن قلبك متعلق بيا وإنك بتحبيني بجد. ولما تزعلي أو تتعصبي عشان حاجة تخصني، أنا عمري ما بشوف ده خنقة ولا تحكم، بالعكس أنا بشوفه حب وخوف واهتمام من واحدة قلبها متعلق بالشخص اللي بتحبه وعايزاه ليها وبس، وده بيخليني أتعلق بيكي أكتر كل يوم 🥺✨",
      "يا موكتي انتي الوحيدة اللي لما تكون زعلانة بحس إن الدنيا كلها ملهاش لازمة، والوحيدة اللي ضحكتها قادرة تغير يوم كامل عندي. انتي الوحيدة اللي بقيت بدور عليها في كل حاجة حلوة، والوحيدة اللي لما تغيب حتى لو شوية بحس إن في حاجة ناقصة جوايا، لأنك ببساطة بقيتي جزء مني، جزء من تفكيري وقلبي وروحي وكل يوم بيمر عليا ❤️",
      "أنا ساعات ببقى عايز أبصلك بس من غير كلام عشان أحس إني مرتاح، لأن وجودك لوحده بيطمني وبيهديني وبيخليني أحس إن الدنيا مهما كانت صعبة فهي أهون طول ما انتي فيها معايا 🤍",
      "يا بنتي أنا بحب تفاصيلك كلها، بحب طريقتك في الكلام، بحب لما تتعصبي بسرعة وبعدين تهدي، بحب لما تغيري عليا، وبحب لما تدلعي، وبحب حتى سكوتك لما تكوني زعلانة لأن كل حاجة فيكي بالنسبالي ليها معنى وليها مكانة كبيرة في قلبي ❤️",
      "بحب حنيتك اللي بتخليني أحس إني طفل صغير محتاج حضنك وكلامك، وبحب خوفك عليا وسؤالك المستمر عني حتى في أصغر التفاصيل اللي يمكن ناس كتير تشوفها عادية، لكن بالنسبة ليا هي أكبر دليل على حبك واهتمامك 🥺✨",
      "وعايزك تعرفي حاجة مهمة أوي وتحطيها جوا قلبك دايمًا، إن أنا عمري ما هسيبك، ومهما حصل بينا من مشاكل أو زعل أو سوء تفاهم أنا دايمًا هفضل ماسك فيكي، لأنك ببساطة مش شخص عادي في حياتي، انتي الشخص اللي قلبي اختاره بجد واللي ارتاحله، واللي حس معاه لأول مرة إن الحب ممكن يبقى أمان وراحة وسند ❤️",
      "يمكن الحياة ساعات تبقى صعبة، ويمكن نمر بأيام وحشة، ويمكن نزعل من بعض، بس طول ما إحنا بنحب بعض بصدق والله ما في حاجة هتقدر تبعدنا عن بعض، لأن الحب الحقيقي مش بيقف عند أول مشكلة، الحب الحقيقي هو إننا نتمسك ببعض أكتر وقت الزعل والخوف والتعب 🤍✨",
      "يا مامي انتي بالنسبة ليا نعمة كبيرة أوي من ربنا، وأنا كل يوم بشكره إنك دخلتي حياتي بالشكل ده، لأنك غيرتي فيا حاجات كتير وحسستيني بمشاعر عمري ما حسيتها قبل كده. خليتيني أحب الحياة أكتر وأحب نفسي أكتر، لمجرد إن في حد زيك بيحبني وبيخاف عليا وبيهتم بيا بالشكل ده ❤️",
      "أنا بحب لما تقوليلي خلي بالك من نفسك، وبحب لما تسأليني أكلت ولا لأ، وبحب لما تزعلي لو حسيتي إني تعبان أو مضايق، لأن كل ده بيخليني أحس إن في حد شايلني جواه بجد 🥺",
      "يا توفي، يمكن أنا مش بعرف أعبر دايمًا عن اللي جوايا، ويمكن ساعات بسكت كتير، بس صدقيني قلبي مليان كلام ليكي، مليان حب وتعلق وخوف عليكي بطريقة كبيرة أوي، لأنك بالنسبالي مش مجرد علاقة وخلاص، انتي حياة كاملة أنا عايشها بكل تفاصيلها ❤️",
      "أنا لما بفكر في المستقبل أول حد بييجي في بالي هو انتي، ولما بتخيل أي حاجة حلوة نفسي أعيشها بلاقيكي موجودة فيها، لأن قلبي خلاص اتعود عليكي ومبقاش شايف الدنيا غير بيكي 🤍✨",
      "بحب لما تضحكي، وبحب لما تدلعي، وبحب لما تبقي زعلانة وتعملي نفسك قوية وانتي من جواكي محتاجة حضن، وبحب لما تبقي طفلة معايا وتتكلمي براحتك من غير خوف، وبحب إنك على طبيعتك معايا لأن ده بيخليني أحس إني قريب من قلبك بجد ❤️",
      "وبحب فيكي إنك رغم كل اللي ممكن يكون جواكي لسه عندك قدرة تحبي بصدق وتهتمي وتخافي وتدي مشاعر من قلبك، وده شيء نادر أوي في الزمن ده 🥺✨",
      "يا موكتي، أنا بقيت بخاف عليكي أكتر من نفسي. أي حاجة تضايقك بتوجعني، وأي دمعة تنزل منك بتكسرني، وكل اللي نفسي فيه إني أشوفك مبسوطة ومرتاحه ومطمنة طول الوقت. نفسي أكون الشخص اللي يهون عليكي الدنيا ويخليكي تحسي إن مهما الدنيا كانت صعبة ففي حد دايمًا جنبك ماسك إيدك ومش هيسيبك ❤️",
      "وأوعدك إنك عمرك ما هتكوني لوحدك طول ما أنا موجود، لأنك بقيتي مسؤوليتي وفرحتي وراحة قلبي وكل حاجة حلوة ليا 🤍",
      "أنا بحب غيرتك عليا أوي، وبحب لما تبقي عايزة وقتي واهتمامي وكلامي، لأن ده بيحسسني قد إيه أنا مهم عندك. وصدقيني عمري ما هزهق من حبك ولا من اهتمامك، بالعكس كل يوم بيمر بيخليني أتعلق بيكي أكتر وأكتر ❤️",
      "يا بنتي، انتي الوحيدة اللي لما أكون مخنوق مجرد كلامك بيهديني، والوحيدة اللي لما الدنيا تضغط عليا أحس إن حضنك هو المكان الوحيد اللي أقدر أرتاح فيه، والوحيدة اللي بقيت أستنى منها رسالة أو مكالمة عشان يومي يبقى أحلى ❤️",
      "يا مامي لو تعرفي مكانتك عندي عاملة إزاي، كنتي هتعرفي إن مفيش حد في الدنيا كلها يقدر ياخد مكانك من قلبي، لأنك ببساطة بقيتي أقرب إنسانة لروحي وأقرب حد لقلبي ❤️",
      "أنا لما بفرح أول حد بفكر أكلمه هو انتي، ولما بزعل أول حد نفسي أحكيله هو انتي، ولما بخاف أول حد بدور على أمانه هو انتي، لأنك بقيتي البيت اللي بروحله من الدنيا كلها 🥺✨",
      "وعايزك دايمًا تطمني وتحطي جواكي إن أنا مش هتغير عليكي ولا هبعد عنك ولا همل منك مهما حصل، لأن الحب اللي جوايا ناحيتك حب حقيقي طالع من قلبي بجد ومش مجرد كلام بيتقال ❤️",
      "أنا اختارتك انتي، وقلبي ارتاح معاكي انتي، ومبقاش شايف غيرك، ومش عايز غيرك، وكل اللي نفسي فيه إننا نفضل سوا مهما حصل 🤍",
      "يا توفي يا روح قلبي، أنا بحب فيكي حتى الحاجات اللي انتي ممكن تكوني شايفاها عيوب، لأن كل حاجة فيكي بالنسبالي مميزة. بحب عصبيتك الصغيرة، بحب طريقتك لما تزعلي وبعدين ترجعي تضحكي، بحب اهتمامك اللي بيبان في كل كلمة وكل تصرف، وبحب خوفك عليا اللي بيخليني أحس إني متشاف ومتحب بجد ❤️",
      "نفسي أفضل طول العمر الشخص اللي يقدر يحتويكي ويطمن قلبك ويخليكي دايمًا حاسة بالأمان. نفسي أفضل الحضن اللي يجريله قلبك أول ما يتعب، ونفسي أفضل الشخص اللي مهما الدنيا خوفتك تلاقيه جنبك يقولك متخافيش أنا موجود ❤️",
      "وأوعدك إن مهما حصل هفضل أحبك بنفس اللهفة ونفس الخوف عليكي ونفس التعلق بيكي، لأن حبك بقى جزء مني ومستحيل أقدر أطلعه من قلبي 🤍✨",
      "يا موكتي، انتي بالنسبة ليا أجمل صدفة وأحلى رزق وأحن قلب شافته عيني، وأنا بجد ممتن لكل لحظة عشتها معاكي، ولكل ضحكة، ولكل خناقة صغيرة انتهت بإننا قربنا من بعض أكتر يا بنوتي ❤️",
      "أنا عايزك تنامي كل يوم يا ماما وانتي مطمنة إن في حد بيحبك بصدق، حد شايفك أجمل واحدة في الدنيا، حد بيخاف على زعلك أكتر من زعله، وحد مستعد يعمل أي حاجة عشان يشوف ضحكتك ويرجعلك الأمان ❤️✨",
      "أنا ليكي بكل قلبي وروحي، ومهما الدنيا لفت بينا هفضل دايمًا جنبك ماسك إيدك وبقولك إنك أحلى حاجة حصلتلي في حياتي. بحبك يا ام تيا 🥺♥️♥️♥️♥️♥️",
    ],
    []
  );

  const reasons = useMemo(
    () => [
      "ضحكتك اللي بتهون أي زعل",
      "صوتك اللي بيهدي قلبي",
      "حنانك وخوفك عليا",
      "غيرتك اللي بحبها",
      "طريقتك لما تدلعي",
      "سكوتك حتى لما تبقي زعلانة",
      "وجودك اللي بيطمني",
      "إنك بقيتي بيتي وأماني",
    ],
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => setShowLoader(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const startDate = new Date(START_DATE);

    const updateCounter = () => {
      const now = new Date().getTime();
      const start = startDate.getTime();
      const difference = now - start;

      if (difference <= 0) {
        setCounter({
          days: "00",
          hours: "00",
          minutes: "00",
          seconds: "00",
        });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
      );
      const minutes = Math.floor(
        (difference % (1000 * 60 * 60)) / (1000 * 60)
      );
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setCounter({
        days: String(days).padStart(2, "0"),
        hours: String(hours).padStart(2, "0"),
        minutes: String(minutes).padStart(2, "0"),
        seconds: String(seconds).padStart(2, "0"),
      });
    };

    updateCounter();
    const interval = setInterval(updateCounter, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!started) return;
    const audio = audioRef.current;
    if (!audio) return;

    audio.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [started]);

  const handleUnlock = (e) => {
    e.preventDefault();

    if (password === SITE_PASSWORD) {
      setIsUnlocked(true);
      setError("");
    } else {
      setError(`الباسورد غلط يا ${DISPLAY_NAME} 🤍`);
    }
  };

  const toggleSong = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  };

  const songPercent = audioProgress.duration
    ? (audioProgress.current / audioProgress.duration) * 100
    : 0;

  if (showLoader) {
    return (
      <div className="loader" dir="rtl">
        <style>{styles}</style>
        <div className="loader-card">
          <div className="loader-heart">❤️</div>
          <h1>بنجهز حاجة مخصوص لـ {DISPLAY_NAME}</h1>
          <p>كلام من القلب... وعداد من أول الحكاية</p>
        </div>
      </div>
    );
  }

  if (!isUnlocked) {
    return (
      <div className="password-page" dir="rtl">
        <style>{styles}</style>

        <div className="stars">
          <span>✨</span>
          <span>❤️</span>
          <span>🤍</span>
          <span>✨</span>
          <span>❤️</span>
        </div>

        <form className="password-card" onSubmit={handleUnlock}>
          <div className="lock">🔐</div>
          <span className="badge">رسالة مخصوصة جدًا</span>
          <h1>اكتبي الباسورد يا {DISPLAY_NAME}</h1>
          <p>
            الصفحة دي معمولة ليكي مخصوص، فيها كلام كتير من القلب،
            وعداد من يوم مميز جدًا.
          </p>

          <input
            type="password"
            placeholder="اكتبي الباسورد هنا"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit">افتحي الرسالة ❤️</button>

          {error && <div className="error">{error}</div>}
        </form>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="intro-page" dir="rtl">
        <style>{styles}</style>

        <div className="intro-card">
          <span className="badge">✨ بداية الحكاية</span>
          <h1>{DISPLAY_NAME}</h1>
          <TypingText
            text="في ناس وجودها بيغيّر شكل الأيام... وانتي أجمل وجود دخل حياتي."
            speed={35}
          />
          <p>
            قبل ما تدخلي، خدي نفس هادي...
            لأن اللي جاي مش مجرد كلام، ده إحساس كبير معمول ليكي انتي وبس.
          </p>
          <button onClick={() => setStarted(true)}>ابدئي الحكاية ❤️</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page" dir="rtl">
      <style>{styles}</style>

      <audio
        ref={audioRef}
        loop
        preload="auto"
        onTimeUpdate={() =>
          setAudioProgress({
            current: audioRef.current?.currentTime || 0,
            duration: audioRef.current?.duration || 0,
          })
        }
        onLoadedMetadata={() =>
          setAudioProgress({
            current: audioRef.current?.currentTime || 0,
            duration: audioRef.current?.duration || 0,
          })
        }
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      >
        <source src={SONG_SRC} type="audio/mpeg" />
      </audio>

      <div className="bg-orb orb1"></div>
      <div className="bg-orb orb2"></div>
      <div className="bg-orb orb3"></div>

      <div className="float-hearts">
        <span>❤️</span>
        <span>✨</span>
        <span>🤍</span>
        <span>🥺</span>
        <span>❤️</span>
        <span>✨</span>
      </div>

      <main className="container">
        <section className="hero glass">
          <span className="badge">يا توفي يا موكتي يا مامي يا بنتي</span>
          <h1>{DISPLAY_NAME}</h1>
          <h2>يا أحلى وأغلى حاجة في حياتي ❤️✨</h2>
          <p>
            الصفحة دي معمولة مخصوص عشان تقولك إنك مش مجرد شخص عادي،
            انتي أمان وونس وراحة قلب وحاجة غالية جدًا.
          </p>

          <div className="hero-actions">
            <button onClick={toggleSong}>
              {isPlaying ? "إيقاف أغنية الشامي" : "تشغيل أغنية الشامي"}
            </button>
            <button
              className="secondary"
              onClick={() =>
                document.getElementById("message")?.scrollIntoView({
                  behavior: "smooth",
                })
              }
            >
              افتحي الكلام ❤️
            </button>
          </div>
        </section>

        <section className="counter-section glass">
          <span className="badge">⏳ عداد الحكاية</span>
          <h2>من يوم 5 / 8 / 2025</h2>

          <div className="counter-grid">
            <div>
              <strong>{counter.days}</strong>
              <span>يوم</span>
            </div>
            <div>
              <strong>{counter.hours}</strong>
              <span>ساعة</span>
            </div>
            <div>
              <strong>{counter.minutes}</strong>
              <span>دقيقة</span>
            </div>
            <div>
              <strong>{counter.seconds}</strong>
              <span>ثانية</span>
            </div>
          </div>
        </section>

        <section className="music-card glass">
          <div className="music-top">
            <div className={`disc ${isPlaying ? "spin" : ""}`}>🎵</div>
            <div>
              <h3>أغنية الشامي</h3>
              <p>حط ملف الأغنية باسم el-shami.mp3 داخل فولدر public</p>
            </div>
            <button onClick={toggleSong}>{isPlaying ? "Pause" : "Play"}</button>
          </div>

          <div className="bar">
            <span style={{ width: `${songPercent}%` }}></span>
          </div>

          <div className="time-row">
            <small>{formatTime(audioProgress.current)}</small>
            <small>{formatTime(audioProgress.duration)}</small>
          </div>
        </section>

        <section className="reasons-section glass">
          <span className="badge">❤️ حاجات بحبها فيكي</span>
          <h2>تفاصيلك كلها ليها مكانة</h2>

          <div className="reasons-grid">
            {reasons.map((item, index) => (
              <div className="reason-card" key={index}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <p>{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="message-section glass" id="message">
          <span className="badge">💌 رسالة من القلب</span>
          <h2>الكلام اللي جوايا ليكي يا {DISPLAY_NAME}</h2>

          <div className="paragraphs">
            {paragraphs.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="promise-section glass">
          <span className="badge">🤍 وعد</span>
          <h2>هفضل جنبك مهما حصل</h2>
          <p>
            انتي مش مجرد اسم في حياتي، انتي أمان وراحة وبيت لقلبي.
            مهما الأيام تتعبنا أو يحصل زعل، هفضل متمسك بيكي وبحبك
            وباختيار قلبي ليكي.
          </p>
        </section>

        <section className="final-section glass">
          <span className="badge">❤️ آخر كلام</span>
          <h2>بحبك يا {DISPLAY_NAME}</h2>
          <p>
            بحبك يا ملك، يا توفي، يا موكتي، يا مامي، يا بنتي،
            يا أحلى وأغلى حاجة حصلتلي في حياتي.
          </p>

          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            ارجعي للبداية
          </button>
        </section>
      </main>
    </div>
  );
}

const styles = `
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: "Tahoma", "Arial", sans-serif;
  background:
    radial-gradient(circle at top right, rgba(255, 120, 180, 0.35), transparent 35%),
    radial-gradient(circle at bottom left, rgba(255, 210, 230, 0.45), transparent 35%),
    linear-gradient(135deg, #210016, #4b0b2f, #16000f);
  color: #fff;
}

button,
input {
  font-family: inherit;
}

.loader,
.password-page,
.intro-page,
.page {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

.loader,
.password-page,
.intro-page {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.loader-card,
.password-card,
.intro-card,
.glass {
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(18px);
  border-radius: 34px;
}

.loader-card,
.password-card,
.intro-card {
  width: min(520px, 100%);
  padding: 34px;
  text-align: center;
  position: relative;
  z-index: 2;
}

.loader-heart {
  width: 86px;
  height: 86px;
  margin: 0 auto 18px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.16);
  font-size: 38px;
  animation: pulse 1.4s infinite;
}

.lock {
  font-size: 48px;
  margin-bottom: 14px;
}

.badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 9px 15px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  color: #ffdce9;
  font-size: 14px;
  margin-bottom: 14px;
}

.password-card h1,
.intro-card h1,
.hero h1 {
  margin: 10px 0;
  font-size: clamp(34px, 8vw, 82px);
  color: #ffe7f1;
  text-shadow: 0 0 24px rgba(255, 151, 201, 0.65);
}

.password-card p,
.intro-card p,
.hero p,
.promise-section p,
.final-section p {
  color: #ffeaf3;
  line-height: 2;
}

.password-card input {
  width: 100%;
  margin-top: 18px;
  padding: 16px 18px;
  border: none;
  border-radius: 18px;
  outline: none;
  background: rgba(255, 255, 255, 0.92);
  color: #3b0825;
  font-size: 18px;
  text-align: center;
}

button {
  border: none;
  cursor: pointer;
  border-radius: 999px;
  padding: 14px 24px;
  margin-top: 16px;
  color: #4c062b;
  background: linear-gradient(135deg, #fff0f7, #ff9dcc);
  font-weight: 800;
  box-shadow: 0 14px 30px rgba(255, 105, 180, 0.28);
  transition: 0.25s ease;
}

button:hover {
  transform: translateY(-2px);
  box-shadow: 0 18px 38px rgba(255, 105, 180, 0.38);
}

.secondary {
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.25);
}

.error {
  margin-top: 14px;
  color: #ffd1df;
  font-weight: 700;
}

.typing-text {
  min-height: 70px;
  color: #fff3f8;
  font-size: 20px;
  line-height: 2;
}

.container {
  width: min(1120px, calc(100% - 32px));
  margin: 0 auto;
  padding: 42px 0 80px;
  position: relative;
  z-index: 2;
}

.hero {
  text-align: center;
  padding: 52px 28px;
  margin-bottom: 22px;
}

.hero h2 {
  margin: 0 auto 16px;
  font-size: clamp(24px, 4vw, 44px);
  color: #ffd6e8;
}

.hero-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.counter-section,
.music-card,
.reasons-section,
.message-section,
.promise-section,
.final-section {
  padding: 28px;
  margin-top: 22px;
}

.counter-section {
  text-align: center;
}

.counter-section h2,
.reasons-section h2,
.message-section h2,
.promise-section h2,
.final-section h2 {
  margin: 0 0 22px;
  color: #ffe6f0;
  font-size: clamp(26px, 4vw, 42px);
}

.counter-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.counter-grid div {
  padding: 22px 10px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.12);
}

.counter-grid strong {
  display: block;
  font-size: clamp(28px, 5vw, 58px);
  color: #fff;
}

.counter-grid span {
  display: block;
  margin-top: 6px;
  color: #ffdce9;
}

.music-top {
  display: flex;
  align-items: center;
  gap: 16px;
}

.music-top h3 {
  margin: 0;
  color: #fff;
}

.music-top p {
  margin: 6px 0 0;
  color: #ffdce9;
  line-height: 1.7;
}

.music-top button {
  margin-right: auto;
  margin-top: 0;
}

.disc {
  min-width: 58px;
  width: 58px;
  height: 58px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 28px;
  background: rgba(255, 255, 255, 0.16);
}

.spin {
  animation: spin 2.5s linear infinite;
}

.bar {
  height: 10px;
  margin-top: 22px;
  background: rgba(255, 255, 255, 0.18);
  border-radius: 999px;
  overflow: hidden;
}

.bar span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #fff, #ff9dcc);
  border-radius: inherit;
}

.time-row {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
  color: #ffe4ef;
}

.reasons-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.reason-card {
  min-height: 130px;
  padding: 18px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.13);
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.reason-card span {
  color: #ffb7d4;
  font-weight: 900;
  font-size: 22px;
}

.reason-card p {
  margin: 12px 0 0;
  color: #fff3f8;
  line-height: 1.8;
}

.paragraphs {
  display: grid;
  gap: 16px;
}

.paragraphs p {
  margin: 0;
  padding: 20px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.11);
  color: #fff5fa;
  line-height: 2.15;
  font-size: 17px;
}

.final-section {
  text-align: center;
}

.stars,
.float-hearts {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.stars span,
.float-hearts span {
  position: absolute;
  opacity: 0.8;
  animation: float 7s ease-in-out infinite;
}

.stars span:nth-child(1),
.float-hearts span:nth-child(1) {
  top: 12%;
  right: 12%;
  font-size: 26px;
}

.stars span:nth-child(2),
.float-hearts span:nth-child(2) {
  top: 22%;
  left: 14%;
  font-size: 30px;
  animation-delay: 1s;
}

.stars span:nth-child(3),
.float-hearts span:nth-child(3) {
  bottom: 18%;
  right: 18%;
  font-size: 24px;
  animation-delay: 2s;
}

.stars span:nth-child(4),
.float-hearts span:nth-child(4) {
  bottom: 12%;
  left: 18%;
  font-size: 28px;
  animation-delay: 3s;
}

.stars span:nth-child(5),
.float-hearts span:nth-child(5) {
  top: 50%;
  left: 8%;
  font-size: 22px;
  animation-delay: 4s;
}

.float-hearts span:nth-child(6) {
  top: 62%;
  right: 7%;
  font-size: 24px;
  animation-delay: 5s;
}

.bg-orb {
  position: fixed;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  filter: blur(12px);
  opacity: 0.45;
  pointer-events: none;
  z-index: 1;
}

.orb1 {
  top: -110px;
  right: -80px;
  background: #ff8cc2;
}

.orb2 {
  bottom: -130px;
  left: -90px;
  background: #ffbfd9;
}

.orb3 {
  top: 42%;
  left: 8%;
  background: #bb4b86;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.08);
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0) rotate(0);
  }
  50% {
    transform: translateY(-22px) rotate(8deg);
  }
}

@media (max-width: 800px) {
  .counter-grid,
  .reasons-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .music-top {
    align-items: flex-start;
    flex-direction: column;
  }

  .music-top button {
    margin-right: 0;
  }
}

@media (max-width: 520px) {
  .counter-grid,
  .reasons-grid {
    grid-template-columns: 1fr;
  }

  .password-card,
  .intro-card,
  .loader-card,
  .hero,
  .counter-section,
  .music-card,
  .reasons-section,
  .message-section,
  .promise-section,
  .final-section {
    border-radius: 24px;
    padding: 22px;
  }

  .paragraphs p {
    font-size: 15.5px;
    line-height: 2;
  }
}
`;