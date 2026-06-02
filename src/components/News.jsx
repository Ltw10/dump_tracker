import { useState } from "react";
import gio100Image from "../assets/gio_100_dump.jpeg";
import lukeTpIssueImage from "../assets/luke_empty_toilet_paper_issue.jpeg";
import jdToiletSiteImage from "../assets/jd_toilet_site.jpg";
import buddyTheElfJdImage from "../assets/buddy_the_elf_jd.jpeg";
import ethanRooftopViewsImage from "../assets/ethan_rooftop_views.jpeg";
import "./News.css";

// Stats for the Gio 100 article — fixed as of February 12, 2026 (do not update)
const GIO_100_ARTICLE_STATS_AS_OF_FEB_12 = {
  dumpCount2026: 100,
  avgPerDay: 2.73,
  rank2026: null,
  distinctLocations: null,
  singleDayRecord: null,
};

function News({ user, onBack }) {
  const [selectedArticleId, setSelectedArticleId] = useState(null);
  const gioStats = GIO_100_ARTICLE_STATS_AS_OF_FEB_12;

  const articles = [
    {
      id: "ethan-roof-restroom-emergency",
      title: "🏃 Ethan Survives Dawn Run, Roof Restroom, and 19-Wipe Explosive",
      author: "Dump Tracker News",
      date: "May 28, 2026",
      content: (
        <article className="news-article-body">
          <p>
            What began as a routine pre-dawn five-mile run with the boys ended
            in one of the most harrowing bathroom missions ever logged on Dump
            Tracker. <strong>Ethan</strong> entered the morning with a supply
            crisis already brewing: he had run out of toilet paper the night
            before, and the store would not open until 9 a.m.
          </p>
          <p>
            For Ethan, the math is simple and unforgiving — he has to go before
            every run, or it will come during. He knew before leaving that a
            pre-run visit was not in the cards. Still, he laced up and hit the
            pavement at the crack of dawn, committed to finishing five miles
            and dealing with the consequences at home with paper towels as a
            backup plan.
          </p>
          <p>
            Halfway through the run, the situation turned critical. Ethan could
            feel it brewing and briefly considered hunting down a public
            restroom mid-route. He chose to persevere instead, banking on his
            own bathroom being the finish line. He completed the full five
            miles, then biked the final mile home. As he drew near his building,
            his body already knew relief was close — in Ethan's words, he was{" "}
            <strong>"connecting to the Bluetooth toilet"</strong>: not actual
            tech, but that gut-level signal that you're almost home and the
            process wants to start. He was still holding the line, barely.
          </p>
          <p>
            Upon reaching his building, a last-minute tactical pivot changed
            everything: Ethan remembered there is a public restroom on the
            roof. He took the elevator up with the clock running out.
          </p>
          <p>
            The men's room was the first stop. No toilet paper. The women's
            room, fully stocked. Ethan barely made it to the bowl — dripping in
            sweat, still fighting to get his shorts down — and in the chaos, the
            bathroom light never turned on. He completed the mission in total
            darkness.
          </p>
          <p>
            The log tells the rest: a <strong>new location</strong>, classified
            as an <strong>explosive dump</strong>, with a staggering{" "}
            <strong>19 wipes</strong>.
          </p>
          <figure className="news-article-figure">
            <img
              src={ethanRooftopViewsImage}
              alt="Ethan's final rooftop view after the morning emergency"
            />
            <figcaption>
              Ethan's final rooftop view — where he stretched afterward to get
              his day started.
            </figcaption>
          </figure>
          <p>
            Hands washed, Ethan took in the skyline from the roof and got his
            day started — a man who had stared down a dawn run, an empty roll,
            and a dark rooftop bathroom, and still came out the other side.
          </p>
        </article>
      ),
    },
    {
      id: "jd-record-setting-7-dump-day",
      title: "🔥 JD Sets New Standard With Legendary 7-Dump Day",
      author: "Dump Tracker News",
      date: "April 14, 2026",
      content: (
        <article className="news-article-body">
          <p>
            History was made on <strong>April 13th, 20206</strong>, when{" "}
            <strong>JD</strong> reportedly delivered a record-setting
            <strong> 7-dump day</strong>. Analysts are already calling it one of
            the most physically and emotionally demanding single-day
            performances ever logged in Dump Tracker history.
          </p>
          <figure className="news-article-figure">
            <img
              src={jdToiletSiteImage}
              alt="JD's toilet command center during the record-setting 7-dump day"
            />
            <figcaption>
              The command center where all seven missions were allegedly
              completed.
            </figcaption>
          </figure>
          <p>
            The red stains on the wall have sparked immediate investigation. Are
            these simply innocent marks, or are they battle scars from the war
            that occurred on this now legendary day?
          </p>
          <p>
            Investigators also flagged the cup on the back of the toilet. Was it
            casual bathroom decor, or crucial hydration support for water breaks
            between rounds of combat?
          </p>
          <p>
            One question remains too horrifying to confirm: hopefully that brush
            on the toilet was never needed. Fans and officials alike have agreed
            to classify that detail as "best left unknown."
          </p>
          <p>
            Near the base of the arena, plumber drain fluid was spotted on the
            ground. Tactical cleanup? Emergency countermeasure? Psychological
            warfare? No official statement has been issued, but speculation is
            reaching all-time highs.
          </p>
          <figure className="news-article-figure">
            <img
              src={buddyTheElfJdImage}
              alt="Funny comparison image of Buddy the Elf and JD on the toilet"
            />
            <figcaption>
              Cultural experts compare the scene to <em>Elf</em>: same toilet
              energy, less Christmas spirit, more gastrointestinal destiny.
            </figcaption>
          </figure>
          <p>
            Whether this event was pure skill, sheer willpower, or a
            once-in-a-generation bathroom heater, one thing is certain:
            <strong> the 7-dump benchmark now belongs to JD.</strong>
          </p>
        </article>
      ),
    },
    {
      id: "luke-155-toilet-paper-catastrophe",
      title: "🧻 Luke's 155th Dump Ends in Toilet Paper Catastrophe",
      author: "Dump Tracker News",
      date: "April 1, 2026",
      content: (
        <article className="news-article-body">
          <p>
            What looked like an average morning quickly turned into a full-blown
            emergency for <strong>Luke</strong> during his first dump of the
            day, which also happened to be his{" "}
            <strong>155th logged dump</strong>.
          </p>
          <figure className="news-article-figure">
            <img
              src={lukeTpIssueImage}
              alt="Empty toilet paper holder found during Luke's 155th dump"
            />
            <figcaption>
              The scene of the crime: an empty toilet paper rack before the
              morning mission.
            </figcaption>
          </figure>
          <p>
            Luke entered the bathroom expecting business as usual, but was met
            with catastrophe at the finish line: Taylor had left the toilet
            paper rack empty. With no roll in reach and no margin for error, the
            operation went from routine to survival mode in seconds.
          </p>
          <p>
            The only backup rolls were located in the laundry room. That meant
            one option: a full <strong>penguin walk, cheeks out</strong>, across
            the house to secure ammunition and return to base so the job could
            be completed.
          </p>
          <p>
            Given the timing, Luke briefly wondered if this was a cruel April
            Fools prank before committing to the emergency supply run.
          </p>
          <p>
            It was a very unexpected start to what seemed like an average
            morning. Luke still got it done with an{" "}
            <strong>8-wipe classic dump</strong>, but not without adversity,
            tactical movement, and a reminder to always check inventory before
            launch.
          </p>
        </article>
      ),
    },
    {
      id: "gio-100-dumps",
      title: "🎉 Giovanni Caracciolo Hits 100 Dumps",
      author: "Dump Tracker News",
      date: "February 12, 2026",
      content: (
        <article className="news-article-body">
          <p>
            <strong>Giovanni Caracciolo</strong> reached a major milestone on
            Thursday, February 12th, 2026: his 100th dump of the year. The
            achievement caps an impressive run of consistency since joining Dump
            Tracker 2026.
          </p>
          <figure className="news-article-figure">
            <img
              src={gio100Image}
              alt="Giovanni Caracciolo holding a sign showing 100"
            />
            <figcaption>
              Giovanni Caracciolo celebrates 100 dumps on February 12, 2026.
            </figcaption>
          </figure>
          <p>
            To get to 100, Gio averaged{" "}
            <strong>
              {typeof gioStats.avgPerDay === "number"
                ? gioStats.avgPerDay.toFixed(2)
                : gioStats.avgPerDay}{" "}
              dumps per day
            </strong>
            , putting him among the most consistent contributors on the
            platform. With 100 dumps logged in 2026 so far, he has established
            himself as a force to be reckoned with on the yearly leaderboard.
            {gioStats.rank2026 != null && (
              <>
                {" "}
                As of this writing, he holds{" "}
                <strong>#{gioStats.rank2026}</strong> on the 2026 leaderboard.
              </>
            )}
          </p>
          {gioStats.distinctLocations != null &&
            gioStats.distinctLocations > 0 && (
              <p>
                Caracciolo has logged dumps at{" "}
                <strong>{gioStats.distinctLocations}</strong> distinct location
                {gioStats.distinctLocations !== 1 ? "s" : ""}, proving that
                dedication knows no address.
              </p>
            )}
          {gioStats.singleDayRecord != null &&
            Number(gioStats.singleDayRecord) > 0 && (
              <p>
                His single-day record stands at{" "}
                <strong>{gioStats.singleDayRecord}</strong> dump
                {Number(gioStats.singleDayRecord) !== 1 ? "s" : ""}, showing he
                can turn it on when it matters.
              </p>
            )}
          <p>
            Congratulations to Giovanni on 100 dumps. Here's to the next
            hundred. 🚽
          </p>
        </article>
      ),
    },
  ];

  const selectedArticle = selectedArticleId
    ? articles.find((a) => a.id === selectedArticleId)
    : null;

  return (
    <div className="news-container">
      <div className="news-header">
        <button
          onClick={() =>
            selectedArticle ? setSelectedArticleId(null) : onBack()
          }
          className="back-button"
        >
          ← {selectedArticle ? "Back to list" : "Back"}
        </button>
        <h1>📰 News</h1>
        <div style={{ width: "60px" }}></div>
      </div>

      <div className="news-content">
        {selectedArticle ? (
          <div className="news-article-detail">
            <h2 className="news-article-title">{selectedArticle.title}</h2>
            <div className="news-article-meta">
              <span className="news-article-author">
                {selectedArticle.author}
              </span>
              <span className="news-article-date">{selectedArticle.date}</span>
            </div>
            <div className="news-article-content">
              {selectedArticle.content}
            </div>
          </div>
        ) : (
          <ul className="news-articles-list">
            {articles.map((art) => (
              <li key={art.id}>
                <button
                  type="button"
                  className="news-article-list-item"
                  onClick={() => setSelectedArticleId(art.id)}
                >
                  <span className="news-list-item-title">{art.title}</span>
                  <span className="news-list-item-meta">
                    {art.author} · {art.date}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default News;
