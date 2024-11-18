
import { Leetcode } from '@codingsnack/leetcode-api';

const ChooseQuestion = () => {


  // csrftoken= siiVE33MC5Dsx5r5LlwudF9E0bftukIMue5fwNFabfRtQYzc90J3HJ7LuSj6ixM3
  // LEETCODE_SESSION = ***REMOVED***
    
  
  const csrfToken = 'siiVE33MC5Dsx5r5LlwudF9E0bftukIMue5fwNFabfRtQYzc90J3HJ7LuSj6ixM3';
  // LEETCODE_SESSION after you've logged in
  const session = '***REMOVED***';

  const lc = new Leetcode({ csrfToken, session });

  const onQuestionClick = async() => {
    const problem = await lc.getProblem('two-sum');
    console.log("Leetcode question")
    console.log(problem);
    }
 

  return (
    <div className="flex justify-end gap-2 items-center mt-5 ">

      <button
        name="Question"
        type="button"
        className="bg-main-color-900 gap-2 inline-flex items-center justify-center rounded-md px-5 py-2 text-sm font-semibold text-white-50 shadow-sm hover:bg-main-color-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-slate-400"
        disabled={false}
        onClick={onQuestionClick}>
             Choose Question
        </button>
    
      
    </div>
  );
};

export default ChooseQuestion;
