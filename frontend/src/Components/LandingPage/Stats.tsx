const stats = [
  { id: 1, name: "Number of Users", value: "1000+" },
  { id: 2, name: "Interviews Conducted", value: "2000+" },
  { id: 3, name: "Avg engagement time", value: "10+ minutes" },
];
const Stats = () => {
  return (
    <div>
      <div className="bg-white-50 py-24 sm:py-10">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <dl className="grid grid-cols-1 gap-x-8 gap-y-16 text-center lg:grid-cols-3">
            {stats.map((stat) => (
              <div
                key={stat.id}
                className="mx-auto flex max-w-xs flex-col gap-y-4"
              >
                <dt className="text-2xl leading-7 text-gray-600">
                  {stat.name}
                </dt>
                <dd className="order-first text-3xl font-bold text-main-color-900 tracking-tight sm:text-5xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
};

export default Stats;
