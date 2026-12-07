"use client";

import { useState } from "react";
import {
  UserRound,
  ArrowUpRight,
  ArrowLeft,
  Mountain,
  Award,
  Heart,
  CalendarCheck,
  Phone,
  Mail,
  Gift,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { SiWise, SiMonzo, SiRevolut, SiPaypal } from "react-icons/si";

type Language = "en" | "ja" | "zh";
type Screen = "home" | "about" | "tip";

type GalleryItem =
  | { type: "image"; src: string; alt: string }
  | { type: "video"; src: string; alt: string };

const galleryItems: GalleryItem[] = [
  { type: "video", src: "/gallery/gall1.mp4", alt: "Skiing video" },
  { type: "image", src: "/gallery/gall2.jpg", alt: "Gallery photo 2" },
  { type: "image", src: "/gallery/gall3.jpg", alt: "Gallery photo 3" },
  { type: "image", src: "/gallery/gall4.jpeg", alt: "Gallery photo 4" },
  { type: "image", src: "/gallery/gall5.jpg", alt: "Gallery photo 5" },
  { type: "image", src: "/gallery/gall6.jpeg", alt: "Gallery photo 6" },
  { type: "image", src: "/gallery/gall7.jpeg", alt: "Gallery photo 7" },
  { type: "image", src: "/gallery/gall8.jpeg", alt: "Gallery photo 8" },
];

const translations = {
  en: {
    hello: "Hello, I'm Will.",
    location: "Ski & snowboard instructor · Hokkaido, Japan",
    thankYou: "Thanks for skiing with me today. I hope you had a great time on the mountain! If requesting me or leaving a review please refer to me as Welsh Will!",
    review: "Enjoyed your lesson?",
    reviewDescription: "Leave a Google review!",
    whatsapp: "WhatsApp",
    whatsappDescription: "Questions, photos or videos? Get in touch.",
    booking: "Check availability",
    bookingDescription: "View lessons and book through NBS",
    contactNBS: "Contact NBS",
    nbsPhone: "+81 136 21 5050",
    nbsEmail: "info@nbsjapan.com",
    about: "About me",
    aboutTitle: "About me",
    aboutText:
      "I'm Will, a Welsh ski and snowboard instructor with a passion for skiing, travelling and spending time in the mountains. I've been fortunate to work across Austria, Japan and New Zealand, gaining experience in different mountain environments and meeting people from all over the world.",
    seasonsTitle: "Seasons on the snow",
    seasonsSubtitle: "Seven seasons across three countries",
    austria: "Austria",
    japan: "Japan",
    nz: "New Zealand",
    season: "SEASONS",
    qualificationsTitle: "Qualifications",
    austrianQualification: "Austrian Anwärter",
    austrianDetail: "Ski Instructor · Level 1 & 2",
    siaQualification: "SIA Level 1",
    siaDetail: "Ski Instructor · Japan",
    basiQualification: "BASI Level 1",
    basiDetail: "Snowboard Instructor",
    teachingTitle: "My teaching approach",
    teachingText:
      "I believe patience and understanding are at the heart of good teaching. Everyone learns at a different pace, and I enjoy adapting my lessons to suit each individual's ability, confidence and goals.",
    teachingTextTwo:
      "I aim to create a relaxed and encouraging environment where people feel comfortable asking questions, making mistakes and developing at their own pace. Whether you're completely new to skiing or looking to refine your technique, I want you to feel supported, build confidence and most importantly enjoy your time on the mountain.",
    back: "Back to home",
    tip: "Leave a tip",
    tipTitle: "Leave Will a tip",
    tipDescription: "Enjoyed your lesson? If you'd like to leave a voluntary tip, you can use any of the options below. It's completely optional. Thank you!",
    tipInstruction: "Choose a payment method",
    paypalQr: "Or scan the PayPal QR code",
  },

  ja: {
    hello: "こんにちは、Willです。",
    location: "スキー・スノーボードインストラクター · 北海道",
    thankYou: "今日は一緒に滑ってくれてありがとうございました！楽しい時間を過ごしていただけたら嬉しいです。もし私をリクエストしたりレビューを残したりする場合は、 Welsh Will と呼んでください！",
    review: "レッスンはいかがでしたか？",
    reviewDescription: "Googleレビューを書いていただけると嬉しいです。",
    whatsapp: "WhatsApp",
    whatsappDescription: "質問や写真、動画など、お気軽にご連絡ください。",
    booking: "空き状況を確認",
    bookingDescription: "NBSでレッスンを確認・予約",
    contactNBS: "NBSへのお問い合わせ",
    nbsPhone: "+81 136 21 5050",
    nbsEmail: "info@nbsjapan.com",
    about: "私について",
    aboutTitle: "プロフィール",
    aboutText:
      "ウェールズ出身のスキー・スノーボードインストラクター、Willです。スキーや旅行、山で過ごすことが大好きです。これまでオーストリア、日本、ニュージーランドで働き、さまざまな山の環境で経験を積んできました。",
    seasonsTitle: "これまでのシーズン",
    seasonsSubtitle: "3か国で合計7シーズン",
    austria: "オーストリア",
    japan: "日本",
    nz: "ニュージーランド",
    season: "シーズン",
    qualificationsTitle: "資格",
    austrianQualification: "オーストリア Anwärter",
    austrianDetail: "スキーインストラクター · レベル1・2",
    siaQualification: "SIA レベル1",
    siaDetail: "スキーインストラクター · 日本",
    basiQualification: "BASI レベル1",
    basiDetail: "スノーボードインストラクター",
    teachingTitle: "レッスンについて",
    teachingText:
      "良い指導には、忍耐と相手を理解することが大切だと考えています。一人ひとり学ぶペースは違うので、それぞれの能力や自信、目標に合わせてレッスンを行います。",
    teachingTextTwo:
      "質問したり、失敗したり、自分のペースで上達できる、リラックスした雰囲気づくりを大切にしています。初めての方も技術を磨きたい方も、自信を持って山での時間を楽しめるようサポートします。",
    back: "ホームに戻る",
    tip: "チップを送る",
    tipTitle: "Willにチップを送る",
    tipDescription: "レッスンを楽しんでいただけましたか？よろしければ、任意でチップを送ることができます。もちろん任意です。ありがとうございます！",
    tipInstruction: "お支払い方法を選択",
    paypalQr: "PayPalのQRコードをスキャン",
  },

  zh: {
    hello: "你好，我是 Will。",
    location: "滑雪及单板滑雪教练 · 日本北海道",
    thankYou: "感谢今天和我一起滑雪！希望您在雪山上度过了愉快的时光。",
    review: "喜欢今天的课程吗？",
    reviewDescription: "欢迎留下 Google 评价！",
    whatsapp: "WhatsApp",
    whatsappDescription: "如有问题、照片或视频，请随时联系我。",
    booking: "查看课程空位",
    bookingDescription: "通过 NBS 查看课程和预约",
    contactNBS: "联系 NBS",
    nbsPhone: "+81 136 21 5050",
    nbsEmail: "info@nbsjapan.com",
    about: "关于我",
    aboutTitle: "关于我",
    aboutText:
      "我叫 Will，来自威尔士，是一名滑雪和单板滑雪教练。我热爱滑雪、旅行和山地生活。曾在奥地利、日本和新西兰工作，在不同的雪山环境中积累了经验。",
    seasonsTitle: "滑雪季经历",
    seasonsSubtitle: "三个国家，共七个雪季",
    austria: "奥地利",
    japan: "日本",
    nz: "新西兰",
    season: "个雪季",
    qualificationsTitle: "资历",
    austrianQualification: "奥地利 Anwärter",
    austrianDetail: "滑雪教练 · 1级和2级",
    siaQualification: "SIA 1级",
    siaDetail: "滑雪教练 · 日本",
    basiQualification: "BASI 1级",
    basiDetail: "单板滑雪教练",
    teachingTitle: "我的教学理念",
    teachingText:
      "我相信耐心和理解是优秀教学的核心。每个人的学习速度都不同，我喜欢根据每个人的能力、信心和目标来调整课程。",
    teachingTextTwo:
      "我希望营造轻松、积极的学习氛围，让大家能够自在地提问、尝试和按照自己的节奏进步。无论您是第一次滑雪，还是希望提高技巧，我都希望帮助您建立信心，享受山上的每一刻。",
    back: "返回主页",
    tip: "留下小费",
    tipTitle: "给 Will 留下小费",
    tipDescription: "喜欢今天的课程吗？如果您愿意，可以选择以下方式自愿留下小费。完全自愿。谢谢！",
    tipInstruction: "选择付款方式",
    paypalQr: "也可以扫描 PayPal 二维码",
  },
};

const googleReviewLink =
  "https://www.google.com/search?q=NBS+Japan+Snowsports+Specialists&rlz=1C5CHFA_enGB913GB913&oq=nbs+japan&gs_lcrp=EgZjaHJvbWUqBggAEEUYOzIGCAAQRRg7MgYIARBFGDkyBggCECMYJzIHCAMQABiABDIHCAQQABiABDIGCAUQRRg8MgYIBhBFGDwyBggHEEUYPNIBCDE5OTZqMGo0qAIDsAIB4gMGEgI2NSBp4gMQEgxvbW5pYm94X2Zsb3cgaPEF7CIeku3QrlE&sourceid=chrome&source=chrome.ob&ie=UTF-8#lrd=0x5f0ab011bfef3a93:0xd9544b853876f13e,3,,,";

export default function Home() {
  const [language, setLanguage] = useState<Language>("en");
  const [screen, setScreen] = useState<Screen>("home");
  const [selectedMedia, setSelectedMedia] = useState<GalleryItem | null>(null);

  const t = translations[language];
  const whatsappLink = "https://wa.me/447845731910";

  return (
    <main className="app-shell">
      <div className="language-switcher" aria-label="Choose language">
        <button
          className={language === "en" ? "active" : ""}
          onClick={() => setLanguage("en")}
        >
          EN
        </button>
        <span>·</span>
        <button
          className={language === "ja" ? "active" : ""}
          onClick={() => setLanguage("ja")}
        >
          日本語
        </button>
        <span>·</span>
        <button
          className={language === "zh" ? "active" : ""}
          onClick={() => setLanguage("zh")}
        >
          中文
        </button>
      </div>

      {screen === "home" && (
        <section className="home-screen">
          <div className="intro-row">
            <div className="profile-avatar">
              <img src="/will.jpeg" alt="Will Marsh, ski instructor" />
            </div>

            <div className="home-heading">
              <h1>
                {t.hello}{" "}
                <img
                  src="https://flagcdn.com/w80/gb-wls.png"
                  alt="Welsh flag"
                  className="welsh-flag"
                />
              </h1>
              <p>{t.location}</p>
            </div>
          </div>

          <p className="thank-you-message">{t.thankYou}</p>

          <div className="home-content-panel guest-home-panel">
            <a
              href={googleReviewLink}
              target="_blank"
              rel="noopener noreferrer"
              className="guest-action review-primary"
            >
              <span className="guest-action-icon review-icon">
                <FcGoogle size={29} />
              </span>
              <span className="guest-action-content">
                <strong>{t.review}</strong>
                <small>{t.reviewDescription}</small>
              </span>
              <ArrowUpRight className="guest-action-arrow" size={21} />
            </a>

            <a
              href="https://book.nbsjapan.com/public/booking/order02.jsf?mv=1"
              target="_blank"
              rel="noopener noreferrer"
              className="guest-action availability-action"
            >
              <span className="guest-action-icon about-icon">
                <CalendarCheck size={25} strokeWidth={1.8} />
              </span>
              <span className="guest-action-content">
                <strong>{t.booking}</strong>
                <small>{t.bookingDescription}</small>
              </span>
              <ArrowUpRight className="guest-action-arrow" size={21} />
            </a>

            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="guest-action"
            >
              <span className="guest-action-icon whatsapp-icon">
                <FaWhatsapp size={29} />
              </span>
              <span className="guest-action-content">
                <strong>{t.whatsapp}</strong>
                <small>{t.whatsappDescription}</small>
              </span>
              <ArrowUpRight className="guest-action-arrow" size={21} />
            </a>

            {/* LEAVE A TIP */}
            <button
              type="button"
              className="guest-action about-me-action"
              onClick={() => setScreen("tip")}
            >
              <span className="guest-action-icon review-icon">
                <Gift size={24} />
              </span>
              <span className="guest-action-content">
                <strong>{t.tip}</strong>
              </span>
              <ArrowUpRight className="guest-action-arrow" size={21} />
            </button>

            <div className="nbs-contact">
              <div className="nbs-contact-heading">
                <strong>{t.contactNBS}</strong>
              </div>
              <div className="nbs-contact-links">
                <a href="tel:+81136215050">
                  <Phone size={17} />
                  <span>{t.nbsPhone}</span>
                </a>
                <a href="mailto:info@nbsjapan.com">
                  <Mail size={17} />
                  <span>{t.nbsEmail}</span>
                </a>
              </div>
            </div>

            <button
              type="button"
              className="guest-action about-me-action"
              onClick={() => setScreen("about")}
              aria-label="Open About me page"
            >
              <span className="guest-action-icon about-icon">
                <UserRound size={24} />
              </span>
              <span className="guest-action-content">
                <strong>{t.about}</strong>
              </span>
              <ArrowUpRight className="guest-action-arrow" size={21} />
            </button>
          </div>
        </section>
      )}

      {screen === "tip" && (
        <section className="sub-screen">
          <button
            type="button"
            className="back-button"
            onClick={() => setScreen("home")}
          >
            <ArrowLeft size={16} />
            {t.back}
          </button>

          <h1>{t.tipTitle}</h1>
          <p className="section-description">{t.tipDescription}</p>

          <div className="home-content-panel">
            <p className="tip-instruction">{t.tipInstruction}</p>

            <a
              href="https://revolut.me/williagpk"
              target="_blank"
              rel="noopener noreferrer"
              className="guest-action"
            >
              <span className="guest-action-icon" style={{ background: "#eeeeee" }}>
                <SiRevolut size={27} color="#222222" />
              </span>
              <span className="guest-action-content">
                <strong>Revolut</strong>
                <small>Send a tip with Revolut</small>
              </span>
              <ArrowUpRight className="guest-action-arrow" size={21} />
            </a>

            <a
              href="https://wise.com/pay/me/wlliamm"
              target="_blank"
              rel="noopener noreferrer"
              className="guest-action"
            >
              <span className="guest-action-icon" style={{ background: "#e5f5ed" }}>
                <SiWise size={27} color="#16845b" />
              </span>
              <span className="guest-action-content">
                <strong>Wise</strong>
                <small>Send a tip with Wise</small>
              </span>
              <ArrowUpRight className="guest-action-arrow" size={21} />
            </a>

            <a
              href="https://monzo.me/williammarsh9"
              target="_blank"
              rel="noopener noreferrer"
              className="guest-action"
            >
              <span className="guest-action-icon" style={{ background: "#e9e8ff" }}>
                <SiMonzo size={27} color="#5146b5" />
              </span>
              <span className="guest-action-content">
                <strong>Monzo</strong>
                <small>Send a tip with Monzo</small>
              </span>
              <ArrowUpRight className="guest-action-arrow" size={21} />
            </a>

            <a
              href="https://paypal.me/marshay8"
              target="_blank"
              rel="noopener noreferrer"
              className="guest-action"
            >
              <span className="guest-action-icon" style={{ background: "#e6f0ff" }}>
                <SiPaypal size={27} color="#003087" />
              </span>
              <span className="guest-action-content">
                <strong>PayPal</strong>
                <small>Send a tip with PayPal</small>
              </span>
              <ArrowUpRight className="guest-action-arrow" size={21} />
            </a>
          </div>

        </section>
      )}

      {screen === "about" && (
        <section className="sub-screen">
          <button
            type="button"
            className="back-button"
            onClick={() => setScreen("home")}
          >
            <ArrowLeft size={16} />
            {t.back}
          </button>

          <h1>{t.aboutTitle}</h1>

          <div className="about-panel">
            <h2>Will Marsh</h2>
            <p>{t.aboutText}</p>
          </div>

          <section className="about-section">
            <div className="about-section-heading">
              <Mountain size={20} />
              <div>
                <h2>{t.seasonsTitle}</h2>
                <p>{t.seasonsSubtitle}</p>
              </div>
            </div>

            <div className="season-list">
              <div className="season-row">
                <span className="season-flag">🇦🇹</span>
                <strong>{t.austria}</strong>
                <span className="season-count">01</span>
                <small>{t.season}</small>
              </div>
              <div className="season-row">
                <span className="season-flag">🇯🇵</span>
                <strong>{t.japan}</strong>
                <span className="season-count">04</span>
                <small>{t.season}</small>
              </div>
              <div className="season-row">
                <span className="season-flag">🇳🇿</span>
                <strong>{t.nz}</strong>
                <span className="season-count">02</span>
                <small>{t.season}</small>
              </div>
            </div>
          </section>

          <section className="about-section">
            <div className="about-section-heading">
              <Award size={20} />
              <div>
                <h2>{t.qualificationsTitle}</h2>
              </div>
            </div>

            <div className="qualification-list">
              <div className="qualification-row">
                <span>🇦🇹</span>
                <div>
                  <strong>{t.austrianQualification}</strong>
                  <p>{t.austrianDetail}</p>
                </div>
              </div>
              <div className="qualification-row">
                <span>🇯🇵</span>
                <div>
                  <strong>{t.siaQualification}</strong>
                  <p>{t.siaDetail}</p>
                </div>
              </div>
              <div className="qualification-row">
                <span>🇬🇧</span>
                <div>
                  <strong>{t.basiQualification}</strong>
                  <p>{t.basiDetail}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="about-section teaching-section">
            <div className="about-section-heading">
              <Heart size={20} />
              <div>
                <h2>{t.teachingTitle}</h2>
              </div>
            </div>

            <div className="teaching-copy">
              <p>{t.teachingText}</p>
              <p>{t.teachingTextTwo}</p>
            </div>
          </section>

          {/* PHOTO AND VIDEO GALLERY */}
          <section className="about-section" aria-label="Photo and video gallery">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: "10px",
              }}
            >
              {galleryItems.map((item) => (
                <button
                  key={item.src}
                  type="button"
                  onClick={() => setSelectedMedia(item)}
                  aria-label={`Open ${item.type}: ${item.alt}`}
                  style={{
                    position: "relative",
                    display: "block",
                    width: "100%",
                    aspectRatio: "4 / 5",
                    padding: 0,
                    border: 0,
                    borderRadius: "12px",
                    overflow: "hidden",
                    background: "#e9e9e9",
                    cursor: "pointer",
                  }}
                >
                  {item.type === "image" ? (
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      style={{
                        display: "block",
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <video
                      src={item.src}
                      preload="auto"
                      muted
                      playsInline
                      onLoadedData={(event) => {
                        event.currentTarget.currentTime = 0.1;
                      }}
                      style={{
                        display: "block",
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  )}

                  {item.type === "video" && (
                    <span
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        inset: 0,
                        display: "grid",
                        placeItems: "center",
                        color: "#fff",
                        background: "rgba(0, 0, 0, 0.16)",
                      }}
                    >
                      <span
                        style={{
                          display: "grid",
                          placeItems: "center",
                          width: "48px",
                          height: "48px",
                          borderRadius: "50%",
                          background: "rgba(0, 0, 0, 0.58)",
                          fontSize: "20px",
                          paddingLeft: "3px",
                        }}
                      >
                        ▶
                      </span>
                    </span>
                  )}
                </button>
              ))}
            </div>
          </section>
        </section>
      )}

      {/* FULL-SCREEN IMAGE / VIDEO VIEWER */}
      {selectedMedia && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedMedia.alt}
          onClick={() => setSelectedMedia(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "grid",
            placeItems: "center",
            padding: "20px",
            background: "rgba(0, 0, 0, 0.92)",
          }}
        >
          <button
            type="button"
            onClick={() => setSelectedMedia(null)}
            aria-label="Close gallery"
            style={{
              position: "absolute",
              top: "18px",
              right: "18px",
              zIndex: 1,
              width: "42px",
              height: "42px",
              border: 0,
              borderRadius: "50%",
              color: "#fff",
              background: "rgba(255, 255, 255, 0.16)",
              fontSize: "28px",
              cursor: "pointer",
            }}
          >
            ×
          </button>

          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "1000px",
              maxHeight: "85vh",
              display: "grid",
              placeItems: "center",
            }}
          >
            {selectedMedia.type === "image" ? (
              <img
                src={selectedMedia.src}
                alt={selectedMedia.alt}
                style={{
                  display: "block",
                  maxWidth: "100%",
                  maxHeight: "85vh",
                  objectFit: "contain",
                  borderRadius: "8px",
                }}
              />
            ) : (
              <video
                src={selectedMedia.src}
                controls
                autoPlay
                playsInline
                style={{
                  display: "block",
                  width: "100%",
                  maxHeight: "85vh",
                  borderRadius: "8px",
                  background: "#000",
                }}
              />
            )}
          </div>
        </div>
      )}
    </main>
  );
}