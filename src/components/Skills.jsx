import Rise from './Rise';
import { settings, skills } from '../content';
import { effects } from '../sound/soundscape';
import { setState, useStore } from '../world/store';

function Skills() {
  const all = skills.flatMap((group) => group.items);
  const name = useStore((s) => s.skill); const active = all.find((skill) => skill.name === name);
  const choose = (skill) => { if (skill.name !== name) { setState({ skill: skill.name }); effects.touch(all.indexOf(skill)); } };

  return (
    <section id="skills" className="place place--low shell" data-stop="skills">
      <Rise className="place__text">
        <h2>{settings.skillsHeading}</h2>
        <p className="skills__detail" aria-live="polite"><strong>{active.name}.</strong> {active.desc}</p>
        {skills.map((group) => (
          <div key={group.name} className="skillset" style={{ '--accent': group.color }}>
            <h3>{group.name}</h3>
            <ul>
              {group.items.map((skill) => (
                <li key={skill.name}>
                  <button type="button" aria-pressed={skill === active} onClick={() => choose(skill)} onPointerEnter={(e) => e.pointerType === 'mouse' && choose(skill)} onFocus={() => choose(skill)}>
                    <skill.icon aria-hidden="true" /> {skill.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Rise>
    </section>
  );
}

export default Skills;
