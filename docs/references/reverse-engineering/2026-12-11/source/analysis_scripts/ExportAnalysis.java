import ghidra.app.script.GhidraScript;
import ghidra.app.decompiler.*;
import ghidra.program.model.listing.*;
import ghidra.program.model.symbol.*;
import java.io.*;
public class ExportAnalysis extends GhidraScript {
 public void run() throws Exception {
  String[] a=getScriptArgs(); File dir=new File(a[0]);dir.mkdirs();
  PrintWriter idx=new PrintWriter(new OutputStreamWriter(new FileOutputStream(new File(dir,"functions.tsv")),"UTF-8"));
  PrintWriter code=new PrintWriter(new OutputStreamWriter(new FileOutputStream(new File(dir,"decompiled.c")),"UTF-8"));
  PrintWriter refs=new PrintWriter(new OutputStreamWriter(new FileOutputStream(new File(dir,"references.tsv")),"UTF-8"));
  idx.println("address\tname\tbody_bytes\tcalled_functions"); refs.println("from_function\tfrom\tto\ttype");
  DecompInterface di=new DecompInterface();di.openProgram(currentProgram);
  FunctionIterator it=currentProgram.getFunctionManager().getFunctions(true);int n=0;
  while(it.hasNext()&&!monitor.isCancelled()) {
   Function f=it.next(); String addr=f.getEntryPoint().toString();
   idx.println(addr+"\t"+f.getName()+"\t"+f.getBody().getNumAddresses()+"\t"+f.getCalledFunctions(monitor));
   InstructionIterator ii=currentProgram.getListing().getInstructions(f.getBody(),true);
   while(ii.hasNext()){Instruction ins=ii.next();for(Reference r:ins.getReferencesFrom()) if(!r.getReferenceType().isFlow())refs.println(addr+"\t"+ins.getAddress()+"\t"+r.getToAddress()+"\t"+r.getReferenceType());}
   if(!f.isExternal()&&!f.isThunk()) {
    DecompileResults res=di.decompileFunction(f,12,monitor);
    code.println("\n/* FUNCTION "+addr+" "+f.getName()+" */");
    if(res.decompileCompleted())code.println(res.getDecompiledFunction().getC());else code.println("/* UNRESOLVED: "+res.getErrorMessage()+" */");
   }
   if(++n%100==0){idx.flush();refs.flush();code.flush();println("Exported "+n+" at "+addr);}
  }
  idx.close();refs.close();code.close();di.dispose();println("DONE functions="+n);
 }
}
