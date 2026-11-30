
type SettingsProps = {
  cardClass: string;
  onVisitWebsite: () => void;
};

export default function Settings({
  cardClass,
  onVisitWebsite,
}: SettingsProps) {
  return (
    <section>
      <div className="mb-8">
        <p className="text-[#c6aa79] text-xs tracking-[4px]">
          PREFERENCES
        </p>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif mt-3">
          Settings
        </h2>
        <p className="text-gray-500 text-sm mt-2">
          SAVORA dashboard information and preferences.
        </p>
      </div>

      <div className="max-w-3xl space-y-5">
        <div className={cardClass}>
          <h3 className="text-xl font-serif">
            Restaurant Information
          </h3>

          <div className="mt-6 space-y-5">
            {[
              ["Restaurant Name", "SAVORA"],
              ["Platform", "Next.js"],
              ["Database", "NeonDB PostgreSQL"],
              ["Dashboard Theme", "Charcoal & Gold"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-white/10 pb-4 last:border-0"
              >
                <span className="text-sm text-gray-500">{label}</span>
                <span className="text-sm">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={cardClass}>
          <h3 className="text-xl font-serif">Website Access</h3>

          <p className="text-sm text-gray-500 mt-3">
            Your public restaurant website remains accessible
            without administrator login. Menu changes are managed
            through the protected dashboard.
          </p>

          <button
            onClick={onVisitWebsite}
            className="mt-5 border border-[#c6aa79]/40 text-[#c6aa79] px-5 py-3 rounded-xl text-sm hover:bg-[#c6aa79]/10"
          >
            Visit Public Website ↗
          </button>
        </div>
      </div>
    </section>
  );
}
