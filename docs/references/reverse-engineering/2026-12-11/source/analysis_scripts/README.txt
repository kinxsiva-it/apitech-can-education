Analysis script snapshot. These are study/reproduction aids, not original application source.
Run from a workspace root with the same work/ and outputs/ structure. Update the explicit source paths to your own copies.
Dependencies used: Python 3.13; pefile 2024.8.26; capstone 5.0.9; dnfile 0.18.0; dncil 1.0.2; ILSpyCmd 9.1.0.7988; Ghidra 11.3.2; JDK 21.
1. inspect_bins.py reads PE structures, hashes and ASCII/UTF16 English strings.
2. ILSpyCmd -p -o outputs/API_EV_v2/decompiled <EXE> decompiles the .NET assembly.
3. catalog.py lists .NET MethodDefs and parses native dialog resources.
4. Run ExportAnalysis.java in Ghidra after native auto-analysis, once per EXE/DLL. Argument: destination directory.
5. Run RefineBMS.java on the EXE analysis to refine CStringW Format and inline the stack-cookie check; retain the first C dump as evidence.
6. message_maps.py scans candidate MFC message entries. These are candidates, not a guaranteed exact UI mapping.
7. report_ev.py and report_bms.py generate Thai HTML reports. finalize.py checks evidence and packages the bundle.
The tools and JDK are not included in this bundle. Nothing here opens serial ports or runs the original programs.
