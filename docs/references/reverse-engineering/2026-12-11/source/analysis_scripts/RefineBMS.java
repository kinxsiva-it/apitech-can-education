import ghidra.app.script.GhidraScript;
import ghidra.app.decompiler.*;
import ghidra.program.model.listing.*;
import ghidra.program.model.data.*;
import ghidra.program.model.symbol.*;
import java.io.*;
public class RefineBMS extends GhidraScript {
 public void run() throws Exception {
  Function cookie=getFunctionAt(toAddr(0x58faf4));
  cookie.setName("security_cookie_check",SourceType.USER_DEFINED);
  cookie.updateFunction("__fastcall",new ReturnParameterImpl(VoidDataType.dataType,currentProgram),Function.FunctionUpdateType.DYNAMIC_STORAGE_ALL_PARAMS,true,SourceType.USER_DEFINED,new ParameterImpl("cookie",UnsignedIntegerDataType.dataType,currentProgram));
  cookie.setInline(true);
  Function f=getFunctionAt(toAddr(0x406730));
  f.setName("CStringW_Format",SourceType.USER_DEFINED);
  f.updateFunction("__cdecl",new ReturnParameterImpl(VoidDataType.dataType,currentProgram),Function.FunctionUpdateType.DYNAMIC_STORAGE_ALL_PARAMS,true,SourceType.USER_DEFINED,new ParameterImpl("self",PointerDataType.dataType,currentProgram),new ParameterImpl("format",new PointerDataType(WideCharDataType.dataType),currentProgram));
  f.setVarArgs(true);
  long[] boolFuncs={0x4281f0,0x4288b0,0x429300,0x448790,0x448bd0,0x449080,0x40b8b0,0x40cc30,0x40e930};
  for(long address:boolFuncs){Function bf=getFunctionAt(toAddr(address));if(bf!=null)bf.setReturnType(IntegerDataType.dataType,SourceType.USER_DEFINED);}
  File dir=new File(getScriptArgs()[0]);dir.mkdirs();
  PrintWriter w=new PrintWriter(new OutputStreamWriter(new FileOutputStream(new File(dir,"domain_refined.c")),"UTF-8"));
  DecompInterface di=new DecompInterface();di.openProgram(currentProgram);
  FunctionIterator it=currentProgram.getFunctionManager().getFunctions(true);int n=0;
  while(it.hasNext()) {f=it.next();long a=f.getEntryPoint().getOffset();if(a<0x401000||a>=0x449200||f.isThunk())continue;
   DecompileResults r=di.decompileFunction(f,20,monitor);w.println("\n/* FUNCTION "+f.getEntryPoint()+" "+f.getName()+" */");
   if(r.decompileCompleted())w.println(r.getDecompiledFunction().getC());else w.println("/* UNRESOLVED "+r.getErrorMessage()+" */");
   if(++n%100==0){w.flush();println("REFINED "+n);}
  }
  w.close();di.dispose();println("REFINED DONE "+n);
 }
}
