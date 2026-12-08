import sys

import pytest

from sandbox_service import runner

LANGS = runner.available_languages()
IS_LINUX = sys.platform.startswith("linux")

HELLO = {
    "python": 'print("hello")',
    "javascript": 'console.log("hello")',
    "typescript": 'const s: string = "hello"; console.log(s)',
    "java": 'class Main { public static void main(String[] a) { System.out.println("hello"); } }',
    "cpp": '#include <iostream>\nint main(){ std::cout << "hello" << std::endl; }',
    "go": 'package main\nimport "fmt"\nfunc main(){ fmt.Println("hello") }',
}
ECHO = {
    "python": "import sys\nprint(sys.stdin.read().strip().upper())",
    "javascript": "let d='';process.stdin.on('data',c=>d+=c).on('end',()=>console.log(d.trim().toUpperCase()))",
    "typescript": "let d: string='';process.stdin.on('data',(c: Buffer)=>d+=c).on('end',()=>console.log(d.trim().toUpperCase()))",
    "java": "import java.util.*; class Main { public static void main(String[] a) { System.out.println(new Scanner(System.in).nextLine().toUpperCase()); } }",
    "cpp": "#include <iostream>\n#include <string>\n#include <algorithm>\nint main(){ std::string s; std::getline(std::cin,s); std::transform(s.begin(),s.end(),s.begin(),::toupper); std::cout<<s<<std::endl; }",
    "go": 'package main\nimport ("bufio";"fmt";"os";"strings")\nfunc main(){ s,_:=bufio.NewReader(os.Stdin).ReadString(\'\\n\'); fmt.Println(strings.ToUpper(strings.TrimSpace(s))) }',
}
RUNTIME_ERROR = {
    "python": "import sys\nsys.exit(3)",
    "javascript": "process.exit(3)",
    "typescript": "process.exit(3)",
    "java": "class Main { public static void main(String[] a) { System.exit(3); } }",
    "cpp": "int main(){ return 3; }",
    "go": 'package main\nimport "os"\nfunc main(){ os.Exit(3) }',
}
LOOP = {
    "python": "while True: pass",
    "javascript": "while(true){}",
    "typescript": "while(true){}",
    "java": "class Main { public static void main(String[] a) { while(true){} } }",
    "cpp": "int main(){ volatile int x=0; while(true){ x++; } }",
    "go": "package main\nfunc main(){ for {} }",
}
COMPILE_ERROR = {
    "java": "class Main { public static void main(String[] a) { int x = ; } }",
    "cpp": "int main(){ return ; ",
    "go": "package main\nfunc main(){ x := }",
}


def params(table):
    return [pytest.param(lang, marks=pytest.mark.skipif(lang not in LANGS, reason=f"{lang} toolchain not installed")) for lang in table]


@pytest.mark.parametrize("lang", params(HELLO))
def test_hello(lang):
    out = runner.run(lang, HELLO[lang])
    assert out.compile_error is None, out.compile_error
    assert out.stdout.strip() == "hello", out.stderr
    assert out.exit_code == 0 and not out.timed_out


@pytest.mark.parametrize("lang", params(ECHO))
def test_stdin_echo(lang):
    out = runner.run(lang, ECHO[lang], stdin="abc\n")
    assert out.stdout.strip() == "ABC", (out.stdout, out.stderr, out.compile_error)


@pytest.mark.parametrize("lang", params(RUNTIME_ERROR))
def test_runtime_exit_code(lang):
    out = runner.run(lang, RUNTIME_ERROR[lang])
    assert out.exit_code == 3, (out.stderr, out.compile_error)


@pytest.mark.parametrize("lang", params(COMPILE_ERROR))
def test_compile_error(lang):
    out = runner.run(lang, COMPILE_ERROR[lang])
    assert out.compile_error
    assert out.stdout == ""


def test_python_syntax_error_is_runtime_stderr():
    out = runner.run("python", "def f(:\n  pass")
    assert out.exit_code != 0 and "SyntaxError" in out.stderr


@pytest.mark.parametrize("lang", params(LOOP))
def test_infinite_loop_times_out(lang):
    out = runner.run(lang, LOOP[lang], timeout_ms=2000)
    # Either the wall-clock timeout fires or RLIMIT_CPU kills it (SIGXCPU) first.
    assert out.timed_out or (out.exit_code is not None and out.exit_code > 128)
    assert out.time_ms < 8000


def test_output_is_capped():
    out = runner.run("python", "import sys\nwhile True: sys.stdout.write('x'*4096)", timeout_ms=5000)
    assert len(out.stdout) <= runner.MAX_OUTPUT
    assert "truncated" in out.stderr


def test_stderr_captured():
    out = runner.run("python", "import sys\nprint('err', file=sys.stderr)")
    assert out.stderr.strip() == "err"


def test_env_is_scrubbed(monkeypatch):
    monkeypatch.setenv("SECRET_TOKEN_FOR_TEST", "leak")
    out = runner.run("python", "import os\nprint(os.environ.get('SECRET_TOKEN_FOR_TEST'))")
    assert out.stdout.strip() == "None"


def test_workdir_removed():
    out = runner.run("python", "import os\nprint(os.getcwd())")
    import os

    assert not os.path.exists(out.stdout.strip())


def test_unsupported_language():
    with pytest.raises(runner.UnsupportedLanguage):
        runner.run("cobol", "")


def test_busy_when_all_slots_taken(monkeypatch):
    taken = []
    while True:
        try:
            taken.append(runner._slots.get_nowait())
        except Exception:
            break
    try:
        with pytest.raises(runner.SandboxBusy):
            runner.run("python", "print(1)", acquire_timeout_s=0.1)
    finally:
        for s in taken:
            runner._slots.put(s)


@pytest.mark.skipif(not IS_LINUX, reason="RLIMIT_AS is not enforced on macOS")
def test_memory_hog_is_contained():
    out = runner.run("python", "x = bytearray(2 * 1024 * 1024 * 1024)\nprint('allocated')")
    assert "allocated" not in out.stdout
    assert out.exit_code != 0


@pytest.mark.skipif(not (IS_LINUX and runner._NPROC), reason="RLIMIT_NPROC only applied on Linux with SANDBOX_NPROC / uid-pool mode")
def test_fork_bomb_is_contained():
    code = "import os\nn=0\ntry:\n    while True:\n        if os.fork()==0:\n            import time; time.sleep(30)\n        n+=1\nexcept OSError:\n    print('limited', n)\n"
    out = runner.run("python", code, timeout_ms=5000)
    assert "limited" in out.stdout or out.timed_out
