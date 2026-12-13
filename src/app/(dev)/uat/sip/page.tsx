import type { Metadata } from "next";
import Link from "next/link";
import styles from "../../../../styles/sip.module.css";

export const metadata: Metadata = {
  title: "Levi Terry - SIP",
  description: "Levi Terry's SIP page",
};

const SIPPage = () => {
  return (
    <>
      <br />

      <h1>SIP</h1>
      <h2>Project Name: Ultrasonic Alarm Clock</h2>

      <br />
      {/* display: "flex", flexDirection: 'row', alignContent: 'center', margin: '0 auto', width: '100%', flexWrap: 'wrap' */}
      <div className={styles.gridContainer}>
        <div className={styles.gridItem}>
          <h2>Innovation Claim</h2>
          <p className={styles.hangingIndent}>
            The Directional Alarm Clock is a user-specific method of alerting
            users with the use of an ultrasound speaker to direct the alarm
            towards the specific sleeper who needs to be woken up without
            disturbing other sleepers nearby.
          </p>
        </div>

        <div className={styles.divider} />

        <div className={styles.gridItem}>
          <h2>Project Description</h2>
          <p className={styles.hangingIndent}>
            This alarm clock will use an ultrasound speaker for directional
            audio to target a specific person, so only the person using the
            alarm will be awoken. Along with directional audio, the clock will
            require the completion of a task to disable the alarm clock to
            activate the brain and get the user ready for the day.
          </p>
        </div>
      </div>

      <br />

      <h2>Pitch</h2>
      <div className="w-full h-full">
        <iframe
          src={`http://docs.google.com/gview?url=https://leviterry.dev/docs/SIP311_Pitch_Directional_Alarm_Clock.pdf?e=mtLhL9&embedded=true`}
          className="w-full h-full rounded"
          width={"100%"}
          height={"100%"}
        />

        <p>
          Preview Not Working?{" "}
          <Link href={"/docs/SIP311_Pitch_Directional_Alarm_Clock.pdf"}>
            SIP311_Pitch_Directional_Alarm_Clock.pdf
          </Link>
        </p>
      </div>
    </>
  );
};

export default SIPPage;
