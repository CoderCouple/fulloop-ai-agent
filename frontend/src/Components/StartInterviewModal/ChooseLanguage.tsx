import { languagesMap } from "@src/Shared/const";
import { setLanguage } from "@src/app/features/sessionSlice";
import { useDispatch } from "react-redux";

const ChooseLanguage = () => {
  const dispatch = useDispatch();

  const onLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (e?.target?.value) {
      languagesMap.map((language) => {
        if (language.name === e.target.value) {
          dispatch(setLanguage(language));
        }
      });
    }
  };

  return (
    <div className="mt-3 mb-5">
      <label className="text-sm font-medium leading-6 text-gray-900 flex">
        Choose Language of Interview
      </label>
      <select
        name="language"
        className="mt-2 block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm sm:leading-6"
        defaultValue="Java"
        onChange={onLanguageChange}
      >
        {languagesMap.map((language) => (
          <option
            key={language.id}
            onSelect={() => {
              dispatch(setLanguage(language));
              console.log("=");
            }}
          >
            {language.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default ChooseLanguage;
