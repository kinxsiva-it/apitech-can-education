using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Diagnostics;
using System.Drawing;
using System.IO.Ports;
using System.Runtime.CompilerServices;
using System.Windows.Forms;
using Microsoft.VisualBasic;
using Microsoft.VisualBasic.CompilerServices;

namespace API_EVt;

[DesignerGenerated]
public class API_EVt : Form
{
	private static List<WeakReference> __ENCList = new List<WeakReference>();

	private IContainer components;

	[AccessedThroughProperty("ComboBox3")]
	private ComboBox _ComboBox3;

	[AccessedThroughProperty("Label5")]
	private Label _Label5;

	[AccessedThroughProperty("GroupBox2")]
	private GroupBox _GroupBox2;

	[AccessedThroughProperty("CheckBox1")]
	private CheckBox _CheckBox1;

	[AccessedThroughProperty("NumericUpDown1")]
	private NumericUpDown _NumericUpDown1;

	[AccessedThroughProperty("Label8")]
	private Label _Label8;

	[AccessedThroughProperty("CB_SerialPort")]
	private ComboBox _CB_SerialPort;

	[AccessedThroughProperty("Connect")]
	private Button _Connect;

	[AccessedThroughProperty("ComboBox5")]
	private ComboBox _ComboBox5;

	[AccessedThroughProperty("Label9")]
	private Label _Label9;

	[AccessedThroughProperty("MotorParameter")]
	private TabPage _MotorParameter;

	[AccessedThroughProperty("OperateStatus")]
	private TabPage _OperateStatus;

	[AccessedThroughProperty("ErrorStatus")]
	private TabPage _ErrorStatus;

	[AccessedThroughProperty("PowerSupply")]
	private TabPage _PowerSupply;

	[AccessedThroughProperty("TabControl2")]
	private TabControl _TabControl2;

	[AccessedThroughProperty("Label10")]
	private Label _Label10;

	[AccessedThroughProperty("Panel1")]
	private Panel _Panel1;

	[AccessedThroughProperty("Label4")]
	private Label _Label4;

	[AccessedThroughProperty("TextBox5")]
	private TextBox _TextBox5;

	[AccessedThroughProperty("TB_DCBusCurrentMax")]
	private TextBox _TB_DCBusCurrentMax;

	[AccessedThroughProperty("Label3")]
	private Label _Label3;

	[AccessedThroughProperty("Label2")]
	private Label _Label2;

	[AccessedThroughProperty("Label1")]
	private Label _Label1;

	[AccessedThroughProperty("TextBox3")]
	private TextBox _TextBox3;

	[AccessedThroughProperty("TextBox2")]
	private TextBox _TextBox2;

	[AccessedThroughProperty("TextBox1")]
	private TextBox _TextBox1;

	[AccessedThroughProperty("Label6")]
	private Label _Label6;

	[AccessedThroughProperty("TextBox6")]
	private TextBox _TextBox6;

	[AccessedThroughProperty("TextBox7")]
	private TextBox _TextBox7;

	[AccessedThroughProperty("Label7")]
	private Label _Label7;

	[AccessedThroughProperty("Label11")]
	private Label _Label11;

	[AccessedThroughProperty("Label12")]
	private Label _Label12;

	[AccessedThroughProperty("TextBox8")]
	private TextBox _TextBox8;

	[AccessedThroughProperty("TextBox9")]
	private TextBox _TextBox9;

	[AccessedThroughProperty("TextBox10")]
	private TextBox _TextBox10;

	[AccessedThroughProperty("Label13")]
	private Label _Label13;

	[AccessedThroughProperty("ComboBox1")]
	private ComboBox _ComboBox1;

	[AccessedThroughProperty("Label14")]
	private Label _Label14;

	[AccessedThroughProperty("TextBox13")]
	private TextBox _TextBox13;

	[AccessedThroughProperty("Label17")]
	private Label _Label17;

	[AccessedThroughProperty("Label16")]
	private Label _Label16;

	[AccessedThroughProperty("TextBox12")]
	private TextBox _TextBox12;

	[AccessedThroughProperty("Label15")]
	private Label _Label15;

	[AccessedThroughProperty("TextBox11")]
	private TextBox _TextBox11;

	[AccessedThroughProperty("TB_MotorSpeed")]
	private TextBox _TB_MotorSpeed;

	[AccessedThroughProperty("Label18")]
	private Label _Label18;

	[AccessedThroughProperty("TextBox21")]
	private TextBox _TextBox21;

	[AccessedThroughProperty("TB_MosfetTemp")]
	private TextBox _TB_MosfetTemp;

	[AccessedThroughProperty("TB_MCUTemp")]
	private TextBox _TB_MCUTemp;

	[AccessedThroughProperty("TextBox18")]
	private TextBox _TextBox18;

	[AccessedThroughProperty("TB_PhaseCurrent")]
	private TextBox _TB_PhaseCurrent;

	[AccessedThroughProperty("TB_DCBusCurrent")]
	private TextBox _TB_DCBusCurrent;

	[AccessedThroughProperty("TB_DCBusVoltage")]
	private TextBox _TB_DCBusVoltage;

	[AccessedThroughProperty("Label25")]
	private Label _Label25;

	[AccessedThroughProperty("Label24")]
	private Label _Label24;

	[AccessedThroughProperty("Label23")]
	private Label _Label23;

	[AccessedThroughProperty("Label22")]
	private Label _Label22;

	[AccessedThroughProperty("Label21")]
	private Label _Label21;

	[AccessedThroughProperty("Label20")]
	private Label _Label20;

	[AccessedThroughProperty("Label19")]
	private Label _Label19;

	[AccessedThroughProperty("Label30")]
	private Label _Label30;

	[AccessedThroughProperty("Label29")]
	private Label _Label29;

	[AccessedThroughProperty("Label28")]
	private Label _Label28;

	[AccessedThroughProperty("Label27")]
	private Label _Label27;

	[AccessedThroughProperty("TextBox26")]
	private TextBox _TextBox26;

	[AccessedThroughProperty("TextBox25")]
	private TextBox _TextBox25;

	[AccessedThroughProperty("TB_ThrottleVoltage")]
	private TextBox _TB_ThrottleVoltage;

	[AccessedThroughProperty("TextBox23")]
	private TextBox _TextBox23;

	[AccessedThroughProperty("Label26")]
	private Label _Label26;

	[AccessedThroughProperty("TextBox22")]
	private TextBox _TextBox22;

	[AccessedThroughProperty("Button1")]
	private Button _Button1;

	[AccessedThroughProperty("Label37")]
	private Label _Label37;

	[AccessedThroughProperty("Label36")]
	private Label _Label36;

	[AccessedThroughProperty("Label35")]
	private Label _Label35;

	[AccessedThroughProperty("Lb_DCBusCurrent")]
	private Label _Lb_DCBusCurrent;

	[AccessedThroughProperty("Lb_DCBusVolt")]
	private Label _Lb_DCBusVolt;

	[AccessedThroughProperty("Lb_MotorSpeed")]
	private Label _Lb_MotorSpeed;

	[AccessedThroughProperty("Label31")]
	private Label _Label31;

	[AccessedThroughProperty("GroupBox1")]
	private GroupBox _GroupBox1;

	[AccessedThroughProperty("Label45")]
	private Label _Label45;

	[AccessedThroughProperty("Label44")]
	private Label _Label44;

	[AccessedThroughProperty("Label43")]
	private Label _Label43;

	[AccessedThroughProperty("Label42")]
	private Label _Label42;

	[AccessedThroughProperty("Label41")]
	private Label _Label41;

	[AccessedThroughProperty("Label40")]
	private Label _Label40;

	[AccessedThroughProperty("Label39")]
	private Label _Label39;

	[AccessedThroughProperty("Label38")]
	private Label _Label38;

	[AccessedThroughProperty("Button9")]
	private Button _Button9;

	[AccessedThroughProperty("Button8")]
	private Button _Button8;

	[AccessedThroughProperty("Bt_OverCurrent")]
	private Button _Bt_OverCurrent;

	[AccessedThroughProperty("Button6")]
	private Button _Button6;

	[AccessedThroughProperty("Bt_UnderVoltage")]
	private Button _Bt_UnderVoltage;

	[AccessedThroughProperty("Button4")]
	private Button _Button4;

	[AccessedThroughProperty("Button3")]
	private Button _Button3;

	[AccessedThroughProperty("Button2")]
	private Button _Button2;

	[AccessedThroughProperty("Label46")]
	private Label _Label46;

	[AccessedThroughProperty("Button10")]
	private Button _Button10;

	[AccessedThroughProperty("GroupBox3")]
	private GroupBox _GroupBox3;

	[AccessedThroughProperty("Lb_PCThrottle")]
	private Label _Lb_PCThrottle;

	[AccessedThroughProperty("Label48")]
	private Label _Label48;

	[AccessedThroughProperty("Lb_ThrottleVoltage")]
	private Label _Lb_ThrottleVoltage;

	[AccessedThroughProperty("PB_ThrottleVoltage")]
	private ProgressBar _PB_ThrottleVoltage;

	[AccessedThroughProperty("Label50")]
	private Label _Label50;

	[AccessedThroughProperty("Button14")]
	private Button _Button14;

	[AccessedThroughProperty("Button13")]
	private Button _Button13;

	[AccessedThroughProperty("Button12")]
	private Button _Button12;

	[AccessedThroughProperty("Button11")]
	private Button _Button11;

	[AccessedThroughProperty("ThottleSetup")]
	private TabPage _ThottleSetup;

	[AccessedThroughProperty("TextBox35")]
	private TextBox _TextBox35;

	[AccessedThroughProperty("TextBox34")]
	private TextBox _TextBox34;

	[AccessedThroughProperty("Label59")]
	private Label _Label59;

	[AccessedThroughProperty("Label58")]
	private Label _Label58;

	[AccessedThroughProperty("Label57")]
	private Label _Label57;

	[AccessedThroughProperty("TextBox33")]
	private TextBox _TextBox33;

	[AccessedThroughProperty("Label56")]
	private Label _Label56;

	[AccessedThroughProperty("Label55")]
	private Label _Label55;

	[AccessedThroughProperty("TB_PCMaxTorque")]
	private TextBox _TB_PCMaxTorque;

	[AccessedThroughProperty("TB_PCMinTorque")]
	private TextBox _TB_PCMinTorque;

	[AccessedThroughProperty("Label54")]
	private Label _Label54;

	[AccessedThroughProperty("Label53")]
	private Label _Label53;

	[AccessedThroughProperty("Label52")]
	private Label _Label52;

	[AccessedThroughProperty("TB_StartTorqe")]
	private TextBox _TB_StartTorqe;

	[AccessedThroughProperty("TB_ThrottleMaxVoltage")]
	private TextBox _TB_ThrottleMaxVoltage;

	[AccessedThroughProperty("TB_ThrottleStartVoltage")]
	private TextBox _TB_ThrottleStartVoltage;

	[AccessedThroughProperty("Label51")]
	private Label _Label51;

	[AccessedThroughProperty("TB_ThrottleMinVoltage")]
	private TextBox _TB_ThrottleMinVoltage;

	[AccessedThroughProperty("Label64")]
	private Label _Label64;

	[AccessedThroughProperty("Label63")]
	private Label _Label63;

	[AccessedThroughProperty("Label62")]
	private Label _Label62;

	[AccessedThroughProperty("TextBox40")]
	private TextBox _TextBox40;

	[AccessedThroughProperty("TextBox39")]
	private TextBox _TextBox39;

	[AccessedThroughProperty("TextBox38")]
	private TextBox _TextBox38;

	[AccessedThroughProperty("Label61")]
	private Label _Label61;

	[AccessedThroughProperty("TextBox37")]
	private TextBox _TextBox37;

	[AccessedThroughProperty("Label60")]
	private Label _Label60;

	[AccessedThroughProperty("TextBox36")]
	private TextBox _TextBox36;

	[AccessedThroughProperty("Label65")]
	private Label _Label65;

	[AccessedThroughProperty("Button16")]
	private Button _Button16;

	[AccessedThroughProperty("Button15")]
	private Button _Button15;

	[AccessedThroughProperty("Label67")]
	private Label _Label67;

	[AccessedThroughProperty("Lb_PhaseCurrent")]
	private Label _Lb_PhaseCurrent;

	[AccessedThroughProperty("Button17")]
	private Button _Button17;

	[AccessedThroughProperty("Button18")]
	private Button _Button18;

	[AccessedThroughProperty("Button19")]
	private Button _Button19;

	[AccessedThroughProperty("Panel2")]
	private Panel _Panel2;

	[AccessedThroughProperty("PictureBox1")]
	private PictureBox _PictureBox1;

	[AccessedThroughProperty("MotorControl")]
	private TabPage _MotorControl;

	[AccessedThroughProperty("SerialPort1")]
	private SerialPort _SerialPort1;

	[AccessedThroughProperty("Timer1")]
	private Timer _Timer1;

	[AccessedThroughProperty("Timer2")]
	private Timer _Timer2;

	[AccessedThroughProperty("Label74")]
	private Label _Label74;

	[AccessedThroughProperty("TextBox45")]
	private TextBox _TextBox45;

	[AccessedThroughProperty("Label73")]
	private Label _Label73;

	[AccessedThroughProperty("TextBox44")]
	private TextBox _TextBox44;

	[AccessedThroughProperty("Label72")]
	private Label _Label72;

	[AccessedThroughProperty("Label71")]
	private Label _Label71;

	[AccessedThroughProperty("Label70")]
	private Label _Label70;

	[AccessedThroughProperty("Label69")]
	private Label _Label69;

	[AccessedThroughProperty("Label68")]
	private Label _Label68;

	[AccessedThroughProperty("Label66")]
	private Label _Label66;

	[AccessedThroughProperty("Label47")]
	private Label _Label47;

	[AccessedThroughProperty("Label34")]
	private Label _Label34;

	[AccessedThroughProperty("Label33")]
	private Label _Label33;

	[AccessedThroughProperty("Label32")]
	private Label _Label32;

	[AccessedThroughProperty("TextBox46")]
	private TextBox _TextBox46;

	[AccessedThroughProperty("Label75")]
	private Label _Label75;

	[AccessedThroughProperty("Label86")]
	private Label _Label86;

	[AccessedThroughProperty("Label85")]
	private Label _Label85;

	[AccessedThroughProperty("Label84")]
	private Label _Label84;

	[AccessedThroughProperty("Label83")]
	private Label _Label83;

	[AccessedThroughProperty("Label82")]
	private Label _Label82;

	[AccessedThroughProperty("Label81")]
	private Label _Label81;

	[AccessedThroughProperty("Label80")]
	private Label _Label80;

	[AccessedThroughProperty("Label79")]
	private Label _Label79;

	[AccessedThroughProperty("Label78")]
	private Label _Label78;

	[AccessedThroughProperty("Label77")]
	private Label _Label77;

	[AccessedThroughProperty("Label76")]
	private Label _Label76;

	[AccessedThroughProperty("Label88")]
	private Label _Label88;

	[AccessedThroughProperty("ProgressBar2")]
	private ProgressBar _ProgressBar2;

	[AccessedThroughProperty("Label87")]
	private Label _Label87;

	[AccessedThroughProperty("ProgressBar1")]
	private ProgressBar _ProgressBar1;

	[AccessedThroughProperty("Button5")]
	private Button _Button5;

	[AccessedThroughProperty("Label90")]
	private Label _Label90;

	[AccessedThroughProperty("Label89")]
	private Label _Label89;

	[AccessedThroughProperty("TextBox14")]
	private TextBox _TextBox14;

	[AccessedThroughProperty("Label93")]
	private Label _Label93;

	[AccessedThroughProperty("TextBox17")]
	private TextBox _TextBox17;

	[AccessedThroughProperty("Label94")]
	private Label _Label94;

	[AccessedThroughProperty("TextBox19")]
	private TextBox _TextBox19;

	[AccessedThroughProperty("Label91")]
	private Label _Label91;

	[AccessedThroughProperty("TextBox15")]
	private TextBox _TextBox15;

	[AccessedThroughProperty("Label92")]
	private Label _Label92;

	[AccessedThroughProperty("TextBox16")]
	private TextBox _TextBox16;

	[AccessedThroughProperty("Label101")]
	private Label _Label101;

	[AccessedThroughProperty("TextBox42")]
	private TextBox _TextBox42;

	[AccessedThroughProperty("Label102")]
	private Label _Label102;

	[AccessedThroughProperty("TextBox43")]
	private TextBox _TextBox43;

	[AccessedThroughProperty("Label103")]
	private Label _Label103;

	[AccessedThroughProperty("TextBox47")]
	private TextBox _TextBox47;

	[AccessedThroughProperty("Label104")]
	private Label _Label104;

	[AccessedThroughProperty("TextBox48")]
	private TextBox _TextBox48;

	[AccessedThroughProperty("Label100")]
	private Label _Label100;

	[AccessedThroughProperty("Label99")]
	private Label _Label99;

	[AccessedThroughProperty("TextBox41")]
	private TextBox _TextBox41;

	[AccessedThroughProperty("Label98")]
	private Label _Label98;

	[AccessedThroughProperty("TextBox27")]
	private TextBox _TextBox27;

	[AccessedThroughProperty("Label97")]
	private Label _Label97;

	[AccessedThroughProperty("TextBox24")]
	private TextBox _TextBox24;

	[AccessedThroughProperty("Label96")]
	private Label _Label96;

	[AccessedThroughProperty("TextBox20")]
	private TextBox _TextBox20;

	[AccessedThroughProperty("Label95")]
	private Label _Label95;

	[AccessedThroughProperty("Label105")]
	private Label _Label105;

	[AccessedThroughProperty("TextBox49")]
	private TextBox _TextBox49;

	[AccessedThroughProperty("Label106")]
	private Label _Label106;

	[AccessedThroughProperty("Label107")]
	private Label _Label107;

	[AccessedThroughProperty("Label108")]
	private Label _Label108;

	[AccessedThroughProperty("Label109")]
	private Label _Label109;

	[AccessedThroughProperty("Pn_WriteParam")]
	private Panel _Pn_WriteParam;

	[AccessedThroughProperty("Button20")]
	private Button _Button20;

	[AccessedThroughProperty("Button7")]
	private Button _Button7;

	[AccessedThroughProperty("Label110")]
	private Label _Label110;

	private byte[] RxByteBF;

	private byte[] TxCommanWrite;

	private int scanTime;

	private int TimeLink;

	private int MotorOnOff;

	private int MotorError;

	internal virtual ComboBox ComboBox3
	{
		[DebuggerNonUserCode]
		get
		{
			return _ComboBox3;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_ComboBox3 = value;
		}
	}

	internal virtual Label Label5
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label5;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label5 = value;
		}
	}

	internal virtual GroupBox GroupBox2
	{
		[DebuggerNonUserCode]
		get
		{
			return _GroupBox2;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_GroupBox2 = value;
		}
	}

	internal virtual CheckBox CheckBox1
	{
		[DebuggerNonUserCode]
		get
		{
			return _CheckBox1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_CheckBox1 = value;
		}
	}

	internal virtual NumericUpDown NumericUpDown1
	{
		[DebuggerNonUserCode]
		get
		{
			return _NumericUpDown1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_NumericUpDown1 = value;
		}
	}

	internal virtual Label Label8
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label8;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label8 = value;
		}
	}

	internal virtual ComboBox CB_SerialPort
	{
		[DebuggerNonUserCode]
		get
		{
			return _CB_SerialPort;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_CB_SerialPort = value;
		}
	}

	internal virtual Button Connect
	{
		[DebuggerNonUserCode]
		get
		{
			return _Connect;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			EventHandler value2 = Connect_Click;
			if (_Connect != null)
			{
				_Connect.Click -= value2;
			}
			_Connect = value;
			if (_Connect != null)
			{
				_Connect.Click += value2;
			}
		}
	}

	internal virtual ComboBox ComboBox5
	{
		[DebuggerNonUserCode]
		get
		{
			return _ComboBox5;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_ComboBox5 = value;
		}
	}

	internal virtual Label Label9
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label9;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label9 = value;
		}
	}

	internal virtual TabPage MotorParameter
	{
		[DebuggerNonUserCode]
		get
		{
			return _MotorParameter;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_MotorParameter = value;
		}
	}

	internal virtual TabPage OperateStatus
	{
		[DebuggerNonUserCode]
		get
		{
			return _OperateStatus;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_OperateStatus = value;
		}
	}

	internal virtual TabPage ErrorStatus
	{
		[DebuggerNonUserCode]
		get
		{
			return _ErrorStatus;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_ErrorStatus = value;
		}
	}

	internal virtual TabPage PowerSupply
	{
		[DebuggerNonUserCode]
		get
		{
			return _PowerSupply;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_PowerSupply = value;
		}
	}

	private virtual TabControl TabControl2
	{
		[DebuggerNonUserCode]
		get
		{
			return _TabControl2;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TabControl2 = value;
		}
	}

	internal virtual Label Label10
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label10;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label10 = value;
		}
	}

	internal virtual Panel Panel1
	{
		[DebuggerNonUserCode]
		get
		{
			return _Panel1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Panel1 = value;
		}
	}

	internal virtual Label Label4
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label4;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label4 = value;
		}
	}

	internal virtual TextBox TextBox5
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox5;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox5 = value;
		}
	}

	internal virtual TextBox TB_DCBusCurrentMax
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_DCBusCurrentMax;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_DCBusCurrentMax = value;
		}
	}

	internal virtual Label Label3
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label3;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label3 = value;
		}
	}

	internal virtual Label Label2
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label2;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label2 = value;
		}
	}

	internal virtual Label Label1
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label1 = value;
		}
	}

	internal virtual TextBox TextBox3
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox3;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox3 = value;
		}
	}

	internal virtual TextBox TextBox2
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox2;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox2 = value;
		}
	}

	internal virtual TextBox TextBox1
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox1 = value;
		}
	}

	internal virtual Label Label6
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label6;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label6 = value;
		}
	}

	internal virtual TextBox TextBox6
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox6;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox6 = value;
		}
	}

	internal virtual TextBox TextBox7
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox7;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox7 = value;
		}
	}

	internal virtual Label Label7
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label7;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label7 = value;
		}
	}

	internal virtual Label Label11
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label11;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label11 = value;
		}
	}

	internal virtual Label Label12
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label12;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label12 = value;
		}
	}

	internal virtual TextBox TextBox8
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox8;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox8 = value;
		}
	}

	internal virtual TextBox TextBox9
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox9;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox9 = value;
		}
	}

	internal virtual TextBox TextBox10
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox10;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox10 = value;
		}
	}

	internal virtual Label Label13
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label13;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label13 = value;
		}
	}

	internal virtual ComboBox ComboBox1
	{
		[DebuggerNonUserCode]
		get
		{
			return _ComboBox1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_ComboBox1 = value;
		}
	}

	internal virtual Label Label14
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label14;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label14 = value;
		}
	}

	internal virtual TextBox TextBox13
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox13;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox13 = value;
		}
	}

	internal virtual Label Label17
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label17;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label17 = value;
		}
	}

	internal virtual Label Label16
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label16;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label16 = value;
		}
	}

	internal virtual TextBox TextBox12
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox12;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox12 = value;
		}
	}

	internal virtual Label Label15
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label15;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label15 = value;
		}
	}

	internal virtual TextBox TextBox11
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox11;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox11 = value;
		}
	}

	internal virtual TextBox TB_MotorSpeed
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_MotorSpeed;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_MotorSpeed = value;
		}
	}

	internal virtual Label Label18
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label18;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label18 = value;
		}
	}

	internal virtual TextBox TextBox21
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox21;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox21 = value;
		}
	}

	internal virtual TextBox TB_MosfetTemp
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_MosfetTemp;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_MosfetTemp = value;
		}
	}

	internal virtual TextBox TB_MCUTemp
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_MCUTemp;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_MCUTemp = value;
		}
	}

	internal virtual TextBox TextBox18
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox18;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox18 = value;
		}
	}

	internal virtual TextBox TB_PhaseCurrent
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_PhaseCurrent;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_PhaseCurrent = value;
		}
	}

	internal virtual TextBox TB_DCBusCurrent
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_DCBusCurrent;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_DCBusCurrent = value;
		}
	}

	internal virtual TextBox TB_DCBusVoltage
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_DCBusVoltage;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_DCBusVoltage = value;
		}
	}

	internal virtual Label Label25
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label25;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label25 = value;
		}
	}

	internal virtual Label Label24
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label24;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label24 = value;
		}
	}

	internal virtual Label Label23
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label23;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label23 = value;
		}
	}

	internal virtual Label Label22
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label22;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label22 = value;
		}
	}

	internal virtual Label Label21
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label21;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label21 = value;
		}
	}

	internal virtual Label Label20
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label20;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label20 = value;
		}
	}

	internal virtual Label Label19
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label19;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label19 = value;
		}
	}

	internal virtual Label Label30
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label30;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label30 = value;
		}
	}

	internal virtual Label Label29
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label29;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label29 = value;
		}
	}

	internal virtual Label Label28
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label28;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label28 = value;
		}
	}

	internal virtual Label Label27
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label27;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label27 = value;
		}
	}

	internal virtual TextBox TextBox26
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox26;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox26 = value;
		}
	}

	internal virtual TextBox TextBox25
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox25;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox25 = value;
		}
	}

	internal virtual TextBox TB_ThrottleVoltage
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_ThrottleVoltage;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_ThrottleVoltage = value;
		}
	}

	internal virtual TextBox TextBox23
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox23;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox23 = value;
		}
	}

	internal virtual Label Label26
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label26;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label26 = value;
		}
	}

	internal virtual TextBox TextBox22
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox22;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox22 = value;
		}
	}

	internal virtual Button Button1
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button1 = value;
		}
	}

	internal virtual Label Label37
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label37;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label37 = value;
		}
	}

	internal virtual Label Label36
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label36;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label36 = value;
		}
	}

	internal virtual Label Label35
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label35;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label35 = value;
		}
	}

	internal virtual Label Lb_DCBusCurrent
	{
		[DebuggerNonUserCode]
		get
		{
			return _Lb_DCBusCurrent;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Lb_DCBusCurrent = value;
		}
	}

	internal virtual Label Lb_DCBusVolt
	{
		[DebuggerNonUserCode]
		get
		{
			return _Lb_DCBusVolt;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Lb_DCBusVolt = value;
		}
	}

	internal virtual Label Lb_MotorSpeed
	{
		[DebuggerNonUserCode]
		get
		{
			return _Lb_MotorSpeed;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Lb_MotorSpeed = value;
		}
	}

	internal virtual Label Label31
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label31;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label31 = value;
		}
	}

	internal virtual GroupBox GroupBox1
	{
		[DebuggerNonUserCode]
		get
		{
			return _GroupBox1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_GroupBox1 = value;
		}
	}

	internal virtual Label Label45
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label45;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label45 = value;
		}
	}

	internal virtual Label Label44
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label44;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label44 = value;
		}
	}

	internal virtual Label Label43
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label43;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label43 = value;
		}
	}

	internal virtual Label Label42
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label42;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label42 = value;
		}
	}

	internal virtual Label Label41
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label41;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label41 = value;
		}
	}

	internal virtual Label Label40
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label40;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label40 = value;
		}
	}

	internal virtual Label Label39
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label39;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label39 = value;
		}
	}

	internal virtual Label Label38
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label38;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label38 = value;
		}
	}

	internal virtual Button Button9
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button9;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button9 = value;
		}
	}

	internal virtual Button Button8
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button8;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button8 = value;
		}
	}

	internal virtual Button Bt_OverCurrent
	{
		[DebuggerNonUserCode]
		get
		{
			return _Bt_OverCurrent;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Bt_OverCurrent = value;
		}
	}

	internal virtual Button Button6
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button6;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button6 = value;
		}
	}

	internal virtual Button Bt_UnderVoltage
	{
		[DebuggerNonUserCode]
		get
		{
			return _Bt_UnderVoltage;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Bt_UnderVoltage = value;
		}
	}

	internal virtual Button Button4
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button4;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button4 = value;
		}
	}

	internal virtual Button Button3
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button3;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button3 = value;
		}
	}

	internal virtual Button Button2
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button2;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button2 = value;
		}
	}

	internal virtual Label Label46
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label46;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label46 = value;
		}
	}

	internal virtual Button Button10
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button10;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button10 = value;
		}
	}

	internal virtual GroupBox GroupBox3
	{
		[DebuggerNonUserCode]
		get
		{
			return _GroupBox3;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_GroupBox3 = value;
		}
	}

	internal virtual Label Lb_PCThrottle
	{
		[DebuggerNonUserCode]
		get
		{
			return _Lb_PCThrottle;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Lb_PCThrottle = value;
		}
	}

	internal virtual Label Label48
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label48;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label48 = value;
		}
	}

	internal virtual Label Lb_ThrottleVoltage
	{
		[DebuggerNonUserCode]
		get
		{
			return _Lb_ThrottleVoltage;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Lb_ThrottleVoltage = value;
		}
	}

	public virtual ProgressBar PB_ThrottleVoltage
	{
		[DebuggerNonUserCode]
		get
		{
			return _PB_ThrottleVoltage;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_PB_ThrottleVoltage = value;
		}
	}

	internal virtual Label Label50
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label50;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label50 = value;
		}
	}

	internal virtual Button Button14
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button14;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button14 = value;
		}
	}

	internal virtual Button Button13
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button13;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button13 = value;
		}
	}

	internal virtual Button Button12
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button12;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button12 = value;
		}
	}

	internal virtual Button Button11
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button11;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button11 = value;
		}
	}

	internal virtual TabPage ThottleSetup
	{
		[DebuggerNonUserCode]
		get
		{
			return _ThottleSetup;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_ThottleSetup = value;
		}
	}

	internal virtual TextBox TextBox35
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox35;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox35 = value;
		}
	}

	internal virtual TextBox TextBox34
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox34;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox34 = value;
		}
	}

	internal virtual Label Label59
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label59;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label59 = value;
		}
	}

	internal virtual Label Label58
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label58;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label58 = value;
		}
	}

	internal virtual Label Label57
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label57;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label57 = value;
		}
	}

	internal virtual TextBox TextBox33
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox33;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox33 = value;
		}
	}

	internal virtual Label Label56
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label56;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label56 = value;
		}
	}

	internal virtual Label Label55
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label55;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label55 = value;
		}
	}

	internal virtual TextBox TB_PCMaxTorque
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_PCMaxTorque;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_PCMaxTorque = value;
		}
	}

	internal virtual TextBox TB_PCMinTorque
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_PCMinTorque;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_PCMinTorque = value;
		}
	}

	internal virtual Label Label54
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label54;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label54 = value;
		}
	}

	internal virtual Label Label53
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label53;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label53 = value;
		}
	}

	internal virtual Label Label52
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label52;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label52 = value;
		}
	}

	internal virtual TextBox TB_StartTorqe
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_StartTorqe;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_StartTorqe = value;
		}
	}

	internal virtual TextBox TB_ThrottleMaxVoltage
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_ThrottleMaxVoltage;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_ThrottleMaxVoltage = value;
		}
	}

	internal virtual TextBox TB_ThrottleStartVoltage
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_ThrottleStartVoltage;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_ThrottleStartVoltage = value;
		}
	}

	internal virtual Label Label51
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label51;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label51 = value;
		}
	}

	internal virtual TextBox TB_ThrottleMinVoltage
	{
		[DebuggerNonUserCode]
		get
		{
			return _TB_ThrottleMinVoltage;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TB_ThrottleMinVoltage = value;
		}
	}

	internal virtual Label Label64
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label64;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label64 = value;
		}
	}

	internal virtual Label Label63
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label63;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label63 = value;
		}
	}

	internal virtual Label Label62
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label62;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label62 = value;
		}
	}

	internal virtual TextBox TextBox40
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox40;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox40 = value;
		}
	}

	internal virtual TextBox TextBox39
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox39;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox39 = value;
		}
	}

	internal virtual TextBox TextBox38
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox38;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox38 = value;
		}
	}

	internal virtual Label Label61
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label61;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label61 = value;
		}
	}

	internal virtual TextBox TextBox37
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox37;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox37 = value;
		}
	}

	internal virtual Label Label60
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label60;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label60 = value;
		}
	}

	internal virtual TextBox TextBox36
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox36;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox36 = value;
		}
	}

	internal virtual Label Label65
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label65;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label65 = value;
		}
	}

	internal virtual Button Button16
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button16;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button16 = value;
		}
	}

	internal virtual Button Button15
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button15;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button15 = value;
		}
	}

	internal virtual Label Label67
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label67;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label67 = value;
		}
	}

	internal virtual Label Lb_PhaseCurrent
	{
		[DebuggerNonUserCode]
		get
		{
			return _Lb_PhaseCurrent;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Lb_PhaseCurrent = value;
		}
	}

	internal virtual Button Button17
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button17;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button17 = value;
		}
	}

	internal virtual Button Button18
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button18;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			EventHandler value2 = Button18_Click;
			if (_Button18 != null)
			{
				_Button18.Click -= value2;
			}
			_Button18 = value;
			if (_Button18 != null)
			{
				_Button18.Click += value2;
			}
		}
	}

	internal virtual Button Button19
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button19;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			EventHandler value2 = Button19_Click;
			if (_Button19 != null)
			{
				_Button19.Click -= value2;
			}
			_Button19 = value;
			if (_Button19 != null)
			{
				_Button19.Click += value2;
			}
		}
	}

	internal virtual Panel Panel2
	{
		[DebuggerNonUserCode]
		get
		{
			return _Panel2;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Panel2 = value;
		}
	}

	internal virtual PictureBox PictureBox1
	{
		[DebuggerNonUserCode]
		get
		{
			return _PictureBox1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_PictureBox1 = value;
		}
	}

	internal virtual TabPage MotorControl
	{
		[DebuggerNonUserCode]
		get
		{
			return _MotorControl;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_MotorControl = value;
		}
	}

	internal virtual SerialPort SerialPort1
	{
		[DebuggerNonUserCode]
		get
		{
			return _SerialPort1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			SerialDataReceivedEventHandler value2 = SerialPort1_DataReceived;
			if (_SerialPort1 != null)
			{
				_SerialPort1.DataReceived -= value2;
			}
			_SerialPort1 = value;
			if (_SerialPort1 != null)
			{
				_SerialPort1.DataReceived += value2;
			}
		}
	}

	internal virtual Timer Timer1
	{
		[DebuggerNonUserCode]
		get
		{
			return _Timer1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			EventHandler value2 = Timer1_Tick;
			if (_Timer1 != null)
			{
				_Timer1.Tick -= value2;
			}
			_Timer1 = value;
			if (_Timer1 != null)
			{
				_Timer1.Tick += value2;
			}
		}
	}

	internal virtual Timer Timer2
	{
		[DebuggerNonUserCode]
		get
		{
			return _Timer2;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			EventHandler value2 = Timer2_Tick;
			if (_Timer2 != null)
			{
				_Timer2.Tick -= value2;
			}
			_Timer2 = value;
			if (_Timer2 != null)
			{
				_Timer2.Tick += value2;
			}
		}
	}

	internal virtual Label Label74
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label74;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label74 = value;
		}
	}

	internal virtual TextBox TextBox45
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox45;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox45 = value;
		}
	}

	internal virtual Label Label73
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label73;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label73 = value;
		}
	}

	internal virtual TextBox TextBox44
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox44;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox44 = value;
		}
	}

	internal virtual Label Label72
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label72;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label72 = value;
		}
	}

	internal virtual Label Label71
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label71;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label71 = value;
		}
	}

	internal virtual Label Label70
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label70;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label70 = value;
		}
	}

	internal virtual Label Label69
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label69;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label69 = value;
		}
	}

	internal virtual Label Label68
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label68;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label68 = value;
		}
	}

	internal virtual Label Label66
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label66;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label66 = value;
		}
	}

	internal virtual Label Label47
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label47;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label47 = value;
		}
	}

	internal virtual Label Label34
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label34;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label34 = value;
		}
	}

	internal virtual Label Label33
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label33;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label33 = value;
		}
	}

	internal virtual Label Label32
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label32;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label32 = value;
		}
	}

	internal virtual TextBox TextBox46
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox46;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox46 = value;
		}
	}

	internal virtual Label Label75
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label75;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label75 = value;
		}
	}

	internal virtual Label Label86
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label86;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label86 = value;
		}
	}

	internal virtual Label Label85
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label85;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label85 = value;
		}
	}

	internal virtual Label Label84
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label84;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label84 = value;
		}
	}

	internal virtual Label Label83
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label83;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label83 = value;
		}
	}

	internal virtual Label Label82
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label82;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label82 = value;
		}
	}

	internal virtual Label Label81
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label81;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label81 = value;
		}
	}

	internal virtual Label Label80
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label80;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label80 = value;
		}
	}

	internal virtual Label Label79
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label79;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label79 = value;
		}
	}

	internal virtual Label Label78
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label78;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label78 = value;
		}
	}

	internal virtual Label Label77
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label77;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label77 = value;
		}
	}

	internal virtual Label Label76
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label76;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label76 = value;
		}
	}

	internal virtual Label Label88
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label88;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label88 = value;
		}
	}

	public virtual ProgressBar ProgressBar2
	{
		[DebuggerNonUserCode]
		get
		{
			return _ProgressBar2;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_ProgressBar2 = value;
		}
	}

	internal virtual Label Label87
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label87;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label87 = value;
		}
	}

	public virtual ProgressBar ProgressBar1
	{
		[DebuggerNonUserCode]
		get
		{
			return _ProgressBar1;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_ProgressBar1 = value;
		}
	}

	internal virtual Button Button5
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button5;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Button5 = value;
		}
	}

	internal virtual Label Label90
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label90;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label90 = value;
		}
	}

	internal virtual Label Label89
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label89;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label89 = value;
		}
	}

	internal virtual TextBox TextBox14
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox14;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox14 = value;
		}
	}

	internal virtual Label Label93
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label93;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label93 = value;
		}
	}

	internal virtual TextBox TextBox17
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox17;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox17 = value;
		}
	}

	internal virtual Label Label94
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label94;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label94 = value;
		}
	}

	internal virtual TextBox TextBox19
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox19;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox19 = value;
		}
	}

	internal virtual Label Label91
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label91;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label91 = value;
		}
	}

	internal virtual TextBox TextBox15
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox15;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox15 = value;
		}
	}

	internal virtual Label Label92
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label92;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label92 = value;
		}
	}

	internal virtual TextBox TextBox16
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox16;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox16 = value;
		}
	}

	internal virtual Label Label101
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label101;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label101 = value;
		}
	}

	internal virtual TextBox TextBox42
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox42;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox42 = value;
		}
	}

	internal virtual Label Label102
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label102;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label102 = value;
		}
	}

	internal virtual TextBox TextBox43
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox43;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox43 = value;
		}
	}

	internal virtual Label Label103
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label103;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label103 = value;
		}
	}

	internal virtual TextBox TextBox47
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox47;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox47 = value;
		}
	}

	internal virtual Label Label104
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label104;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label104 = value;
		}
	}

	internal virtual TextBox TextBox48
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox48;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox48 = value;
		}
	}

	internal virtual Label Label100
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label100;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label100 = value;
		}
	}

	internal virtual Label Label99
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label99;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label99 = value;
		}
	}

	internal virtual TextBox TextBox41
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox41;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox41 = value;
		}
	}

	internal virtual Label Label98
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label98;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label98 = value;
		}
	}

	internal virtual TextBox TextBox27
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox27;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox27 = value;
		}
	}

	internal virtual Label Label97
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label97;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label97 = value;
		}
	}

	internal virtual TextBox TextBox24
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox24;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox24 = value;
		}
	}

	internal virtual Label Label96
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label96;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label96 = value;
		}
	}

	internal virtual TextBox TextBox20
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox20;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox20 = value;
		}
	}

	internal virtual Label Label95
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label95;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label95 = value;
		}
	}

	internal virtual Label Label105
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label105;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label105 = value;
		}
	}

	internal virtual TextBox TextBox49
	{
		[DebuggerNonUserCode]
		get
		{
			return _TextBox49;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_TextBox49 = value;
		}
	}

	internal virtual Label Label106
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label106;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label106 = value;
		}
	}

	internal virtual Label Label107
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label107;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label107 = value;
		}
	}

	internal virtual Label Label108
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label108;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label108 = value;
		}
	}

	internal virtual Label Label109
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label109;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label109 = value;
		}
	}

	internal virtual Panel Pn_WriteParam
	{
		[DebuggerNonUserCode]
		get
		{
			return _Pn_WriteParam;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Pn_WriteParam = value;
		}
	}

	internal virtual Button Button20
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button20;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			EventHandler value2 = Button20_Click;
			if (_Button20 != null)
			{
				_Button20.Click -= value2;
			}
			_Button20 = value;
			if (_Button20 != null)
			{
				_Button20.Click += value2;
			}
		}
	}

	internal virtual Button Button7
	{
		[DebuggerNonUserCode]
		get
		{
			return _Button7;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			EventHandler value2 = Button7_Click;
			if (_Button7 != null)
			{
				_Button7.Click -= value2;
			}
			_Button7 = value;
			if (_Button7 != null)
			{
				_Button7.Click += value2;
			}
		}
	}

	internal virtual Label Label110
	{
		[DebuggerNonUserCode]
		get
		{
			return _Label110;
		}
		[MethodImpl(MethodImplOptions.Synchronized)]
		[DebuggerNonUserCode]
		set
		{
			_Label110 = value;
		}
	}

	public API_EVt()
	{
		__ENCAddToList(this);
		RxByteBF = new byte[65];
		TxCommanWrite = new byte[65];
		scanTime = 0;
		TimeLink = 0;
		MotorOnOff = 0;
		MotorError = 0;
		InitializeComponent();
	}

	[DebuggerNonUserCode]
	private static void __ENCAddToList(object value)
	{
		checked
		{
			lock (__ENCList)
			{
				if (__ENCList.Count == __ENCList.Capacity)
				{
					int num = 0;
					int num2 = __ENCList.Count - 1;
					int num3 = 0;
					while (true)
					{
						int num4 = num3;
						int num5 = num2;
						if (num4 > num5)
						{
							break;
						}
						WeakReference weakReference = __ENCList[num3];
						if (weakReference.IsAlive)
						{
							if (num3 != num)
							{
								__ENCList[num] = __ENCList[num3];
							}
							num++;
						}
						num3++;
					}
					__ENCList.RemoveRange(num, __ENCList.Count - num);
					__ENCList.Capacity = __ENCList.Count;
				}
				__ENCList.Add(new WeakReference(RuntimeHelpers.GetObjectValue(value)));
			}
		}
	}

	[DebuggerNonUserCode]
	protected override void Dispose(bool disposing)
	{
		try
		{
			if ((disposing && components != null) ? true : false)
			{
				components.Dispose();
			}
		}
		finally
		{
			base.Dispose(disposing);
		}
	}

	[System.Diagnostics.DebuggerStepThrough]
	private void InitializeComponent()
	{
		this.components = new System.ComponentModel.Container();
		System.ComponentModel.ComponentResourceManager resources = new System.ComponentModel.ComponentResourceManager(typeof(global::API_EVt.API_EVt));
		this.ComboBox3 = new System.Windows.Forms.ComboBox();
		this.Label5 = new System.Windows.Forms.Label();
		this.GroupBox2 = new System.Windows.Forms.GroupBox();
		this.CheckBox1 = new System.Windows.Forms.CheckBox();
		this.NumericUpDown1 = new System.Windows.Forms.NumericUpDown();
		this.Label8 = new System.Windows.Forms.Label();
		this.CB_SerialPort = new System.Windows.Forms.ComboBox();
		this.Connect = new System.Windows.Forms.Button();
		this.TabControl2 = new System.Windows.Forms.TabControl();
		this.PowerSupply = new System.Windows.Forms.TabPage();
		this.Label4 = new System.Windows.Forms.Label();
		this.TextBox5 = new System.Windows.Forms.TextBox();
		this.TB_DCBusCurrentMax = new System.Windows.Forms.TextBox();
		this.Label3 = new System.Windows.Forms.Label();
		this.Label2 = new System.Windows.Forms.Label();
		this.Label1 = new System.Windows.Forms.Label();
		this.TextBox3 = new System.Windows.Forms.TextBox();
		this.TextBox2 = new System.Windows.Forms.TextBox();
		this.TextBox1 = new System.Windows.Forms.TextBox();
		this.Label10 = new System.Windows.Forms.Label();
		this.ComboBox5 = new System.Windows.Forms.ComboBox();
		this.Label9 = new System.Windows.Forms.Label();
		this.MotorParameter = new System.Windows.Forms.TabPage();
		this.TextBox46 = new System.Windows.Forms.TextBox();
		this.Label75 = new System.Windows.Forms.Label();
		this.TextBox13 = new System.Windows.Forms.TextBox();
		this.Label17 = new System.Windows.Forms.Label();
		this.Label16 = new System.Windows.Forms.Label();
		this.TextBox12 = new System.Windows.Forms.TextBox();
		this.Label15 = new System.Windows.Forms.Label();
		this.TextBox11 = new System.Windows.Forms.TextBox();
		this.Label6 = new System.Windows.Forms.Label();
		this.TextBox6 = new System.Windows.Forms.TextBox();
		this.TextBox7 = new System.Windows.Forms.TextBox();
		this.Label7 = new System.Windows.Forms.Label();
		this.Label11 = new System.Windows.Forms.Label();
		this.Label12 = new System.Windows.Forms.Label();
		this.TextBox8 = new System.Windows.Forms.TextBox();
		this.TextBox9 = new System.Windows.Forms.TextBox();
		this.TextBox10 = new System.Windows.Forms.TextBox();
		this.Label13 = new System.Windows.Forms.Label();
		this.ComboBox1 = new System.Windows.Forms.ComboBox();
		this.Label14 = new System.Windows.Forms.Label();
		this.MotorControl = new System.Windows.Forms.TabPage();
		this.Label101 = new System.Windows.Forms.Label();
		this.TextBox42 = new System.Windows.Forms.TextBox();
		this.Label102 = new System.Windows.Forms.Label();
		this.TextBox43 = new System.Windows.Forms.TextBox();
		this.Label103 = new System.Windows.Forms.Label();
		this.TextBox47 = new System.Windows.Forms.TextBox();
		this.Label104 = new System.Windows.Forms.Label();
		this.TextBox48 = new System.Windows.Forms.TextBox();
		this.Label100 = new System.Windows.Forms.Label();
		this.Label99 = new System.Windows.Forms.Label();
		this.TextBox41 = new System.Windows.Forms.TextBox();
		this.Label98 = new System.Windows.Forms.Label();
		this.TextBox27 = new System.Windows.Forms.TextBox();
		this.Label97 = new System.Windows.Forms.Label();
		this.TextBox24 = new System.Windows.Forms.TextBox();
		this.Label96 = new System.Windows.Forms.Label();
		this.TextBox20 = new System.Windows.Forms.TextBox();
		this.Label95 = new System.Windows.Forms.Label();
		this.Label93 = new System.Windows.Forms.Label();
		this.TextBox17 = new System.Windows.Forms.TextBox();
		this.Label94 = new System.Windows.Forms.Label();
		this.TextBox19 = new System.Windows.Forms.TextBox();
		this.Label91 = new System.Windows.Forms.Label();
		this.TextBox15 = new System.Windows.Forms.TextBox();
		this.Label92 = new System.Windows.Forms.Label();
		this.TextBox16 = new System.Windows.Forms.TextBox();
		this.Label74 = new System.Windows.Forms.Label();
		this.TextBox45 = new System.Windows.Forms.TextBox();
		this.Label73 = new System.Windows.Forms.Label();
		this.TextBox44 = new System.Windows.Forms.TextBox();
		this.ThottleSetup = new System.Windows.Forms.TabPage();
		this.Label90 = new System.Windows.Forms.Label();
		this.Label89 = new System.Windows.Forms.Label();
		this.TextBox14 = new System.Windows.Forms.TextBox();
		this.Label64 = new System.Windows.Forms.Label();
		this.Label63 = new System.Windows.Forms.Label();
		this.Label62 = new System.Windows.Forms.Label();
		this.TextBox40 = new System.Windows.Forms.TextBox();
		this.TextBox39 = new System.Windows.Forms.TextBox();
		this.TextBox38 = new System.Windows.Forms.TextBox();
		this.Label61 = new System.Windows.Forms.Label();
		this.TextBox37 = new System.Windows.Forms.TextBox();
		this.Label60 = new System.Windows.Forms.Label();
		this.TextBox36 = new System.Windows.Forms.TextBox();
		this.TextBox35 = new System.Windows.Forms.TextBox();
		this.TextBox34 = new System.Windows.Forms.TextBox();
		this.Label59 = new System.Windows.Forms.Label();
		this.Label58 = new System.Windows.Forms.Label();
		this.Label57 = new System.Windows.Forms.Label();
		this.TextBox33 = new System.Windows.Forms.TextBox();
		this.Label56 = new System.Windows.Forms.Label();
		this.Label55 = new System.Windows.Forms.Label();
		this.TB_PCMaxTorque = new System.Windows.Forms.TextBox();
		this.TB_PCMinTorque = new System.Windows.Forms.TextBox();
		this.Label54 = new System.Windows.Forms.Label();
		this.Label53 = new System.Windows.Forms.Label();
		this.Label52 = new System.Windows.Forms.Label();
		this.TB_StartTorqe = new System.Windows.Forms.TextBox();
		this.TB_ThrottleMaxVoltage = new System.Windows.Forms.TextBox();
		this.TB_ThrottleStartVoltage = new System.Windows.Forms.TextBox();
		this.Label51 = new System.Windows.Forms.Label();
		this.TB_ThrottleMinVoltage = new System.Windows.Forms.TextBox();
		this.OperateStatus = new System.Windows.Forms.TabPage();
		this.Label105 = new System.Windows.Forms.Label();
		this.TextBox49 = new System.Windows.Forms.TextBox();
		this.Label30 = new System.Windows.Forms.Label();
		this.Label29 = new System.Windows.Forms.Label();
		this.Label28 = new System.Windows.Forms.Label();
		this.Label27 = new System.Windows.Forms.Label();
		this.TextBox26 = new System.Windows.Forms.TextBox();
		this.TextBox25 = new System.Windows.Forms.TextBox();
		this.TB_ThrottleVoltage = new System.Windows.Forms.TextBox();
		this.TextBox23 = new System.Windows.Forms.TextBox();
		this.Label26 = new System.Windows.Forms.Label();
		this.TextBox22 = new System.Windows.Forms.TextBox();
		this.Label25 = new System.Windows.Forms.Label();
		this.Label24 = new System.Windows.Forms.Label();
		this.Label23 = new System.Windows.Forms.Label();
		this.Label22 = new System.Windows.Forms.Label();
		this.Label21 = new System.Windows.Forms.Label();
		this.Label20 = new System.Windows.Forms.Label();
		this.Label19 = new System.Windows.Forms.Label();
		this.TextBox21 = new System.Windows.Forms.TextBox();
		this.TB_MosfetTemp = new System.Windows.Forms.TextBox();
		this.TB_MCUTemp = new System.Windows.Forms.TextBox();
		this.TextBox18 = new System.Windows.Forms.TextBox();
		this.TB_PhaseCurrent = new System.Windows.Forms.TextBox();
		this.TB_DCBusCurrent = new System.Windows.Forms.TextBox();
		this.TB_DCBusVoltage = new System.Windows.Forms.TextBox();
		this.TB_MotorSpeed = new System.Windows.Forms.TextBox();
		this.Label18 = new System.Windows.Forms.Label();
		this.ErrorStatus = new System.Windows.Forms.TabPage();
		this.Label108 = new System.Windows.Forms.Label();
		this.Label109 = new System.Windows.Forms.Label();
		this.Label106 = new System.Windows.Forms.Label();
		this.Label107 = new System.Windows.Forms.Label();
		this.Label86 = new System.Windows.Forms.Label();
		this.Label85 = new System.Windows.Forms.Label();
		this.Label84 = new System.Windows.Forms.Label();
		this.Label83 = new System.Windows.Forms.Label();
		this.Label82 = new System.Windows.Forms.Label();
		this.Label81 = new System.Windows.Forms.Label();
		this.Label80 = new System.Windows.Forms.Label();
		this.Label79 = new System.Windows.Forms.Label();
		this.Label78 = new System.Windows.Forms.Label();
		this.Label77 = new System.Windows.Forms.Label();
		this.Label76 = new System.Windows.Forms.Label();
		this.Label72 = new System.Windows.Forms.Label();
		this.Label71 = new System.Windows.Forms.Label();
		this.Label70 = new System.Windows.Forms.Label();
		this.Label69 = new System.Windows.Forms.Label();
		this.Label68 = new System.Windows.Forms.Label();
		this.Label66 = new System.Windows.Forms.Label();
		this.Label47 = new System.Windows.Forms.Label();
		this.Label34 = new System.Windows.Forms.Label();
		this.Label33 = new System.Windows.Forms.Label();
		this.Label32 = new System.Windows.Forms.Label();
		this.Label65 = new System.Windows.Forms.Label();
		this.Panel1 = new System.Windows.Forms.Panel();
		this.Label88 = new System.Windows.Forms.Label();
		this.ProgressBar2 = new System.Windows.Forms.ProgressBar();
		this.Label87 = new System.Windows.Forms.Label();
		this.ProgressBar1 = new System.Windows.Forms.ProgressBar();
		this.Panel2 = new System.Windows.Forms.Panel();
		this.PictureBox1 = new System.Windows.Forms.PictureBox();
		this.Button16 = new System.Windows.Forms.Button();
		this.Button15 = new System.Windows.Forms.Button();
		this.Label67 = new System.Windows.Forms.Label();
		this.Lb_PhaseCurrent = new System.Windows.Forms.Label();
		this.GroupBox3 = new System.Windows.Forms.GroupBox();
		this.Button5 = new System.Windows.Forms.Button();
		this.Label50 = new System.Windows.Forms.Label();
		this.Button14 = new System.Windows.Forms.Button();
		this.Button13 = new System.Windows.Forms.Button();
		this.Button12 = new System.Windows.Forms.Button();
		this.Button11 = new System.Windows.Forms.Button();
		this.Lb_PCThrottle = new System.Windows.Forms.Label();
		this.Label48 = new System.Windows.Forms.Label();
		this.PB_ThrottleVoltage = new System.Windows.Forms.ProgressBar();
		this.Lb_ThrottleVoltage = new System.Windows.Forms.Label();
		this.GroupBox1 = new System.Windows.Forms.GroupBox();
		this.Label46 = new System.Windows.Forms.Label();
		this.Button10 = new System.Windows.Forms.Button();
		this.Label45 = new System.Windows.Forms.Label();
		this.Label44 = new System.Windows.Forms.Label();
		this.Label43 = new System.Windows.Forms.Label();
		this.Label42 = new System.Windows.Forms.Label();
		this.Label41 = new System.Windows.Forms.Label();
		this.Label40 = new System.Windows.Forms.Label();
		this.Label39 = new System.Windows.Forms.Label();
		this.Label38 = new System.Windows.Forms.Label();
		this.Button9 = new System.Windows.Forms.Button();
		this.Button8 = new System.Windows.Forms.Button();
		this.Bt_OverCurrent = new System.Windows.Forms.Button();
		this.Button6 = new System.Windows.Forms.Button();
		this.Bt_UnderVoltage = new System.Windows.Forms.Button();
		this.Button4 = new System.Windows.Forms.Button();
		this.Button3 = new System.Windows.Forms.Button();
		this.Button2 = new System.Windows.Forms.Button();
		this.Button1 = new System.Windows.Forms.Button();
		this.Label31 = new System.Windows.Forms.Label();
		this.Label37 = new System.Windows.Forms.Label();
		this.Label36 = new System.Windows.Forms.Label();
		this.Label35 = new System.Windows.Forms.Label();
		this.Lb_DCBusCurrent = new System.Windows.Forms.Label();
		this.Lb_DCBusVolt = new System.Windows.Forms.Label();
		this.Lb_MotorSpeed = new System.Windows.Forms.Label();
		this.Button17 = new System.Windows.Forms.Button();
		this.Button18 = new System.Windows.Forms.Button();
		this.Button19 = new System.Windows.Forms.Button();
		this.SerialPort1 = new System.IO.Ports.SerialPort(this.components);
		this.Timer1 = new System.Windows.Forms.Timer(this.components);
		this.Timer2 = new System.Windows.Forms.Timer(this.components);
		this.Pn_WriteParam = new System.Windows.Forms.Panel();
		this.Button7 = new System.Windows.Forms.Button();
		this.Button20 = new System.Windows.Forms.Button();
		this.Label110 = new System.Windows.Forms.Label();
		this.GroupBox2.SuspendLayout();
		((System.ComponentModel.ISupportInitialize)this.NumericUpDown1).BeginInit();
		this.TabControl2.SuspendLayout();
		this.PowerSupply.SuspendLayout();
		this.MotorParameter.SuspendLayout();
		this.MotorControl.SuspendLayout();
		this.ThottleSetup.SuspendLayout();
		this.OperateStatus.SuspendLayout();
		this.ErrorStatus.SuspendLayout();
		this.Panel1.SuspendLayout();
		this.Panel2.SuspendLayout();
		((System.ComponentModel.ISupportInitialize)this.PictureBox1).BeginInit();
		this.GroupBox3.SuspendLayout();
		this.GroupBox1.SuspendLayout();
		this.Pn_WriteParam.SuspendLayout();
		this.SuspendLayout();
		this.ComboBox3.Font = new System.Drawing.Font("Microsoft Sans Serif", 15.75f, System.Drawing.FontStyle.Bold | System.Drawing.FontStyle.Italic, System.Drawing.GraphicsUnit.Point, 0);
		this.ComboBox3.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		this.ComboBox3.FormattingEnabled = true;
		this.ComboBox3.Items.AddRange(new object[4] { "API_EVm410", "API_EVm420", "API_EVm430", "API_EVm450" });
		System.Windows.Forms.ComboBox comboBox = this.ComboBox3;
		System.Drawing.Point location = new System.Drawing.Point(180, 34);
		comboBox.Location = location;
		this.ComboBox3.Name = "ComboBox3";
		this.ComboBox3.RightToLeft = System.Windows.Forms.RightToLeft.No;
		System.Windows.Forms.ComboBox comboBox2 = this.ComboBox3;
		System.Drawing.Size size = new System.Drawing.Size(196, 33);
		comboBox2.Size = size;
		this.ComboBox3.TabIndex = 4;
		this.ComboBox3.Text = "API_EVm410";
		this.Label5.AutoSize = true;
		this.Label5.BackColor = System.Drawing.Color.Black;
		this.Label5.Font = new System.Drawing.Font("Microsoft Sans Serif", 15.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label5.ForeColor = System.Drawing.Color.White;
		System.Windows.Forms.Label label = this.Label5;
		location = new System.Drawing.Point(29, 42);
		label.Location = location;
		this.Label5.Name = "Label5";
		System.Windows.Forms.Label label2 = this.Label5;
		size = new System.Drawing.Size(146, 25);
		label2.Size = size;
		this.Label5.TabIndex = 3;
		this.Label5.Text = "Control Model";
		this.GroupBox2.BackColor = System.Drawing.SystemColors.Control;
		this.GroupBox2.Controls.Add(this.CheckBox1);
		this.GroupBox2.Controls.Add(this.NumericUpDown1);
		this.GroupBox2.Controls.Add(this.Label8);
		this.GroupBox2.Controls.Add(this.CB_SerialPort);
		this.GroupBox2.Controls.Add(this.Connect);
		this.GroupBox2.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.GroupBox groupBox = this.GroupBox2;
		location = new System.Drawing.Point(534, 553);
		groupBox.Location = location;
		this.GroupBox2.Name = "GroupBox2";
		System.Windows.Forms.GroupBox groupBox2 = this.GroupBox2;
		size = new System.Drawing.Size(455, 49);
		groupBox2.Size = size;
		this.GroupBox2.TabIndex = 41;
		this.GroupBox2.TabStop = false;
		this.GroupBox2.Text = "Communication";
		this.CheckBox1.AutoSize = true;
		this.CheckBox1.Checked = true;
		this.CheckBox1.CheckState = System.Windows.Forms.CheckState.Checked;
		System.Windows.Forms.CheckBox checkBox = this.CheckBox1;
		location = new System.Drawing.Point(14, 18);
		checkBox.Location = location;
		this.CheckBox1.Name = "CheckBox1";
		System.Windows.Forms.CheckBox checkBox2 = this.CheckBox1;
		size = new System.Drawing.Size(76, 17);
		checkBox2.Size = size;
		this.CheckBox1.TabIndex = 31;
		this.CheckBox1.Text = "Auto Scan";
		this.CheckBox1.UseVisualStyleBackColor = true;
		this.NumericUpDown1.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		System.Windows.Forms.NumericUpDown numericUpDown = this.NumericUpDown1;
		decimal increment = new decimal(new int[4] { 1200, 0, 0, 0 });
		numericUpDown.Increment = increment;
		System.Windows.Forms.NumericUpDown numericUpDown2 = this.NumericUpDown1;
		location = new System.Drawing.Point(100, 16);
		numericUpDown2.Location = location;
		increment = (this.NumericUpDown1.Maximum = new decimal(new int[4] { 9600, 0, 0, 0 }));
		increment = (this.NumericUpDown1.Minimum = new decimal(new int[4] { 1200, 0, 0, 0 }));
		this.NumericUpDown1.Name = "NumericUpDown1";
		System.Windows.Forms.NumericUpDown numericUpDown3 = this.NumericUpDown1;
		size = new System.Drawing.Size(61, 22);
		numericUpDown3.Size = size;
		this.NumericUpDown1.TabIndex = 30;
		increment = (this.NumericUpDown1.Value = new decimal(new int[4] { 9600, 0, 0, 0 }));
		this.Label8.AutoSize = true;
		this.Label8.ForeColor = System.Drawing.Color.Teal;
		System.Windows.Forms.Label label3 = this.Label8;
		location = new System.Drawing.Point(167, 19);
		label3.Location = location;
		this.Label8.Name = "Label8";
		System.Windows.Forms.Label label4 = this.Label8;
		size = new System.Drawing.Size(84, 13);
		label4.Size = size;
		this.Label8.TabIndex = 16;
		this.Label8.Text = "BPS, None, 8, 1";
		this.CB_SerialPort.FormattingEnabled = true;
		this.CB_SerialPort.Items.AddRange(new object[10] { "COM1", "COM2", "COM3", "COM4", "COM5", "COM6", "COM7", "COM8", "COM9", "COM10" });
		System.Windows.Forms.ComboBox cB_SerialPort = this.CB_SerialPort;
		location = new System.Drawing.Point(273, 16);
		cB_SerialPort.Location = location;
		this.CB_SerialPort.Name = "CB_SerialPort";
		System.Windows.Forms.ComboBox cB_SerialPort2 = this.CB_SerialPort;
		size = new System.Drawing.Size(67, 21);
		cB_SerialPort2.Size = size;
		this.CB_SerialPort.TabIndex = 15;
		this.CB_SerialPort.Text = "COM9";
		this.Connect.BackColor = System.Drawing.Color.Silver;
		System.Windows.Forms.Button connect = this.Connect;
		location = new System.Drawing.Point(356, 15);
		connect.Location = location;
		this.Connect.Name = "Connect";
		System.Windows.Forms.Button connect2 = this.Connect;
		size = new System.Drawing.Size(84, 23);
		connect2.Size = size;
		this.Connect.TabIndex = 3;
		this.Connect.Text = "DisConnect";
		this.Connect.UseVisualStyleBackColor = false;
		this.TabControl2.Alignment = System.Windows.Forms.TabAlignment.Right;
		this.TabControl2.Controls.Add(this.PowerSupply);
		this.TabControl2.Controls.Add(this.MotorParameter);
		this.TabControl2.Controls.Add(this.MotorControl);
		this.TabControl2.Controls.Add(this.ThottleSetup);
		this.TabControl2.Controls.Add(this.OperateStatus);
		this.TabControl2.Controls.Add(this.ErrorStatus);
		System.Windows.Forms.TabControl tabControl = this.TabControl2;
		location = new System.Drawing.Point(697, 5);
		tabControl.Location = location;
		this.TabControl2.Multiline = true;
		this.TabControl2.Name = "TabControl2";
		this.TabControl2.SelectedIndex = 0;
		System.Windows.Forms.TabControl tabControl2 = this.TabControl2;
		size = new System.Drawing.Size(275, 510);
		tabControl2.Size = size;
		this.TabControl2.TabIndex = 42;
		this.PowerSupply.AutoScroll = true;
		this.PowerSupply.BackColor = System.Drawing.SystemColors.ControlLight;
		this.PowerSupply.Controls.Add(this.Label4);
		this.PowerSupply.Controls.Add(this.TextBox5);
		this.PowerSupply.Controls.Add(this.TB_DCBusCurrentMax);
		this.PowerSupply.Controls.Add(this.Label3);
		this.PowerSupply.Controls.Add(this.Label2);
		this.PowerSupply.Controls.Add(this.Label1);
		this.PowerSupply.Controls.Add(this.TextBox3);
		this.PowerSupply.Controls.Add(this.TextBox2);
		this.PowerSupply.Controls.Add(this.TextBox1);
		this.PowerSupply.Controls.Add(this.Label10);
		this.PowerSupply.Controls.Add(this.ComboBox5);
		this.PowerSupply.Controls.Add(this.Label9);
		System.Windows.Forms.TabPage powerSupply = this.PowerSupply;
		location = new System.Drawing.Point(4, 4);
		powerSupply.Location = location;
		this.PowerSupply.Name = "PowerSupply";
		System.Windows.Forms.TabPage powerSupply2 = this.PowerSupply;
		System.Windows.Forms.Padding padding = new System.Windows.Forms.Padding(3);
		powerSupply2.Padding = padding;
		System.Windows.Forms.TabPage powerSupply3 = this.PowerSupply;
		size = new System.Drawing.Size(248, 502);
		powerSupply3.Size = size;
		this.PowerSupply.TabIndex = 0;
		this.PowerSupply.Text = "PowerSupply";
		this.Label4.AutoSize = true;
		this.Label4.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label4.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label5 = this.Label4;
		location = new System.Drawing.Point(6, 151);
		label5.Location = location;
		this.Label4.Name = "Label4";
		System.Windows.Forms.Label label6 = this.Label4;
		size = new System.Drawing.Size(140, 16);
		label6.Size = size;
		this.Label4.TabIndex = 15;
		this.Label4.Text = "Phase Current max (A)";
		this.TextBox5.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox5.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox = this.TextBox5;
		location = new System.Drawing.Point(162, 148);
		textBox.Location = location;
		this.TextBox5.Name = "TextBox5";
		System.Windows.Forms.TextBox textBox2 = this.TextBox5;
		size = new System.Drawing.Size(61, 22);
		textBox2.Size = size;
		this.TextBox5.TabIndex = 14;
		this.TextBox5.Text = "200";
		this.TB_DCBusCurrentMax.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_DCBusCurrentMax.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_DCBusCurrentMax = this.TB_DCBusCurrentMax;
		location = new System.Drawing.Point(162, 120);
		tB_DCBusCurrentMax.Location = location;
		this.TB_DCBusCurrentMax.Name = "TB_DCBusCurrentMax";
		System.Windows.Forms.TextBox tB_DCBusCurrentMax2 = this.TB_DCBusCurrentMax;
		size = new System.Drawing.Size(61, 22);
		tB_DCBusCurrentMax2.Size = size;
		this.TB_DCBusCurrentMax.TabIndex = 13;
		this.TB_DCBusCurrentMax.Text = "70";
		this.Label3.AutoSize = true;
		this.Label3.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label3.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label7 = this.Label3;
		location = new System.Drawing.Point(6, 123);
		label7.Location = location;
		this.Label3.Name = "Label3";
		System.Windows.Forms.Label label8 = this.Label3;
		size = new System.Drawing.Size(146, 16);
		label8.Size = size;
		this.Label3.TabIndex = 12;
		this.Label3.Text = "DC Bus Current max (A)";
		this.Label2.AutoSize = true;
		this.Label2.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label2.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label9 = this.Label2;
		location = new System.Drawing.Point(6, 95);
		label9.Location = location;
		this.Label2.Name = "Label2";
		System.Windows.Forms.Label label10 = this.Label2;
		size = new System.Drawing.Size(141, 16);
		label10.Size = size;
		this.Label2.TabIndex = 11;
		this.Label2.Text = "Soft Under Voltage (V)";
		this.Label1.AutoSize = true;
		this.Label1.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label1.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label11 = this.Label1;
		location = new System.Drawing.Point(6, 67);
		label11.Location = location;
		this.Label1.Name = "Label1";
		System.Windows.Forms.Label label12 = this.Label1;
		size = new System.Drawing.Size(115, 16);
		label12.Size = size;
		this.Label1.TabIndex = 10;
		this.Label1.Text = "Under Voltage (V)";
		this.TextBox3.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox3.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox3 = this.TextBox3;
		location = new System.Drawing.Point(162, 92);
		textBox3.Location = location;
		this.TextBox3.Name = "TextBox3";
		System.Windows.Forms.TextBox textBox4 = this.TextBox3;
		size = new System.Drawing.Size(61, 22);
		textBox4.Size = size;
		this.TextBox3.TabIndex = 9;
		this.TextBox3.Text = "66";
		this.TextBox2.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox2.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox5 = this.TextBox2;
		location = new System.Drawing.Point(162, 64);
		textBox5.Location = location;
		this.TextBox2.Name = "TextBox2";
		System.Windows.Forms.TextBox textBox6 = this.TextBox2;
		size = new System.Drawing.Size(61, 22);
		textBox6.Size = size;
		this.TextBox2.TabIndex = 8;
		this.TextBox2.Text = "62";
		this.TextBox1.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox1.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox7 = this.TextBox1;
		location = new System.Drawing.Point(162, 36);
		textBox7.Location = location;
		this.TextBox1.Name = "TextBox1";
		System.Windows.Forms.TextBox textBox8 = this.TextBox1;
		size = new System.Drawing.Size(61, 22);
		textBox8.Size = size;
		this.TextBox1.TabIndex = 7;
		this.TextBox1.Text = "89.5";
		this.Label10.AutoSize = true;
		this.Label10.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label10.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label13 = this.Label10;
		location = new System.Drawing.Point(6, 39);
		label13.Location = location;
		this.Label10.Name = "Label10";
		System.Windows.Forms.Label label14 = this.Label10;
		size = new System.Drawing.Size(107, 16);
		label14.Size = size;
		this.Label10.TabIndex = 6;
		this.Label10.Text = "Over Voltage (V)";
		this.ComboBox5.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		this.ComboBox5.FormattingEnabled = true;
		this.ComboBox5.Items.AddRange(new object[3] { "48", "60", "72" });
		System.Windows.Forms.ComboBox comboBox3 = this.ComboBox5;
		location = new System.Drawing.Point(162, 9);
		comboBox3.Location = location;
		this.ComboBox5.Name = "ComboBox5";
		System.Windows.Forms.ComboBox comboBox4 = this.ComboBox5;
		size = new System.Drawing.Size(61, 21);
		comboBox4.Size = size;
		this.ComboBox5.TabIndex = 5;
		this.ComboBox5.Text = "72";
		this.Label9.AutoSize = true;
		this.Label9.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label9.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label15 = this.Label9;
		location = new System.Drawing.Point(6, 12);
		label15.Location = location;
		this.Label9.Name = "Label9";
		System.Windows.Forms.Label label16 = this.Label9;
		size = new System.Drawing.Size(123, 16);
		label16.Size = size;
		this.Label9.TabIndex = 4;
		this.Label9.Text = "DC Bus Voltage (V)";
		this.MotorParameter.AutoScroll = true;
		this.MotorParameter.BackColor = System.Drawing.SystemColors.ControlLight;
		this.MotorParameter.Controls.Add(this.TextBox46);
		this.MotorParameter.Controls.Add(this.Label75);
		this.MotorParameter.Controls.Add(this.TextBox13);
		this.MotorParameter.Controls.Add(this.Label17);
		this.MotorParameter.Controls.Add(this.Label16);
		this.MotorParameter.Controls.Add(this.TextBox12);
		this.MotorParameter.Controls.Add(this.Label15);
		this.MotorParameter.Controls.Add(this.TextBox11);
		this.MotorParameter.Controls.Add(this.Label6);
		this.MotorParameter.Controls.Add(this.TextBox6);
		this.MotorParameter.Controls.Add(this.TextBox7);
		this.MotorParameter.Controls.Add(this.Label7);
		this.MotorParameter.Controls.Add(this.Label11);
		this.MotorParameter.Controls.Add(this.Label12);
		this.MotorParameter.Controls.Add(this.TextBox8);
		this.MotorParameter.Controls.Add(this.TextBox9);
		this.MotorParameter.Controls.Add(this.TextBox10);
		this.MotorParameter.Controls.Add(this.Label13);
		this.MotorParameter.Controls.Add(this.ComboBox1);
		this.MotorParameter.Controls.Add(this.Label14);
		System.Windows.Forms.TabPage motorParameter = this.MotorParameter;
		location = new System.Drawing.Point(4, 4);
		motorParameter.Location = location;
		this.MotorParameter.Name = "MotorParameter";
		System.Windows.Forms.TabPage motorParameter2 = this.MotorParameter;
		padding = new System.Windows.Forms.Padding(3);
		motorParameter2.Padding = padding;
		System.Windows.Forms.TabPage motorParameter3 = this.MotorParameter;
		size = new System.Drawing.Size(248, 502);
		motorParameter3.Size = size;
		this.MotorParameter.TabIndex = 1;
		this.MotorParameter.Text = "MotorParameter";
		this.TextBox46.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox46.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox9 = this.TextBox46;
		location = new System.Drawing.Point(162, 64);
		textBox9.Location = location;
		this.TextBox46.Name = "TextBox46";
		System.Windows.Forms.TextBox textBox10 = this.TextBox46;
		size = new System.Drawing.Size(61, 22);
		textBox10.Size = size;
		this.TextBox46.TabIndex = 36;
		this.TextBox46.Text = "36";
		this.Label75.AutoSize = true;
		this.Label75.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label75.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label17 = this.Label75;
		location = new System.Drawing.Point(6, 66);
		label17.Location = location;
		this.Label75.Name = "Label75";
		System.Windows.Forms.Label label18 = this.Label75;
		size = new System.Drawing.Size(127, 16);
		label18.Size = size;
		this.Label75.TabIndex = 35;
		this.Label75.Text = "Motor Back EMF (V)";
		this.TextBox13.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox13.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox11 = this.TextBox13;
		location = new System.Drawing.Point(162, 260);
		textBox11.Location = location;
		this.TextBox13.Name = "TextBox13";
		System.Windows.Forms.TextBox textBox12 = this.TextBox13;
		size = new System.Drawing.Size(61, 22);
		textBox12.Size = size;
		this.TextBox13.TabIndex = 33;
		this.TextBox13.Text = "120";
		this.Label17.AutoSize = true;
		this.Label17.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label17.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label19 = this.Label17;
		location = new System.Drawing.Point(6, 263);
		label19.Location = location;
		this.Label17.Name = "Label17";
		System.Windows.Forms.Label label20 = this.Label17;
		size = new System.Drawing.Size(147, 16);
		label20.Size = size;
		this.Label17.TabIndex = 32;
		this.Label17.Text = "Hall Angle Offset (Deg.)";
		this.Label16.AutoSize = true;
		this.Label16.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label16.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label21 = this.Label16;
		location = new System.Drawing.Point(6, 235);
		label21.Location = location;
		this.Label16.Name = "Label16";
		System.Windows.Forms.Label label22 = this.Label16;
		size = new System.Drawing.Size(132, 16);
		label22.Size = size;
		this.Label16.TabIndex = 31;
		this.Label16.Text = "Max Motor Temp. (C)";
		this.TextBox12.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox12.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox13 = this.TextBox12;
		location = new System.Drawing.Point(162, 232);
		textBox13.Location = location;
		this.TextBox12.Name = "TextBox12";
		System.Windows.Forms.TextBox textBox14 = this.TextBox12;
		size = new System.Drawing.Size(61, 22);
		textBox14.Size = size;
		this.TextBox12.TabIndex = 30;
		this.TextBox12.Text = "150";
		this.Label15.AutoSize = true;
		this.Label15.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label15.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label23 = this.Label15;
		location = new System.Drawing.Point(6, 151);
		label23.Location = location;
		this.Label15.Name = "Label15";
		System.Windows.Forms.Label label24 = this.Label15;
		size = new System.Drawing.Size(117, 16);
		label24.Size = size;
		this.Label15.TabIndex = 29;
		this.Label15.Text = "Low Speed (RPM)";
		this.TextBox11.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox11.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox15 = this.TextBox11;
		location = new System.Drawing.Point(162, 204);
		textBox15.Location = location;
		this.TextBox11.Name = "TextBox11";
		System.Windows.Forms.TextBox textBox16 = this.TextBox11;
		size = new System.Drawing.Size(61, 22);
		textBox16.Size = size;
		this.TextBox11.TabIndex = 28;
		this.TextBox11.Text = "6000";
		this.Label6.AutoSize = true;
		this.Label6.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label6.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label25 = this.Label6;
		location = new System.Drawing.Point(6, 207);
		label25.Location = location;
		this.Label6.Name = "Label6";
		System.Windows.Forms.Label label26 = this.Label6;
		size = new System.Drawing.Size(138, 16);
		label26.Size = size;
		this.Label6.TabIndex = 27;
		this.Label6.Text = "Max Rated Power (W)";
		this.TextBox6.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox6.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox17 = this.TextBox6;
		location = new System.Drawing.Point(162, 176);
		textBox17.Location = location;
		this.TextBox6.Name = "TextBox6";
		System.Windows.Forms.TextBox textBox18 = this.TextBox6;
		size = new System.Drawing.Size(61, 22);
		textBox18.Size = size;
		this.TextBox6.TabIndex = 26;
		this.TextBox6.Text = "3000";
		this.TextBox7.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox7.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox19 = this.TextBox7;
		location = new System.Drawing.Point(162, 148);
		textBox19.Location = location;
		this.TextBox7.Name = "TextBox7";
		System.Windows.Forms.TextBox textBox20 = this.TextBox7;
		size = new System.Drawing.Size(61, 22);
		textBox20.Size = size;
		this.TextBox7.TabIndex = 25;
		this.TextBox7.Text = "50";
		this.Label7.AutoSize = true;
		this.Label7.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label7.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label27 = this.Label7;
		location = new System.Drawing.Point(6, 179);
		label27.Location = location;
		this.Label7.Name = "Label7";
		System.Windows.Forms.Label label28 = this.Label7;
		size = new System.Drawing.Size(110, 16);
		label28.Size = size;
		this.Label7.TabIndex = 24;
		this.Label7.Text = "Rated Power (W)";
		this.Label11.AutoSize = true;
		this.Label11.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label11.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label29 = this.Label11;
		location = new System.Drawing.Point(6, 123);
		label29.Location = location;
		this.Label11.Name = "Label11";
		System.Windows.Forms.Label label30 = this.Label11;
		size = new System.Drawing.Size(130, 16);
		label30.Size = size;
		this.Label11.TabIndex = 23;
		this.Label11.Text = "Rated Speed (RPM)";
		this.Label12.AutoSize = true;
		this.Label12.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label12.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label31 = this.Label12;
		location = new System.Drawing.Point(6, 95);
		label31.Location = location;
		this.Label12.Name = "Label12";
		System.Windows.Forms.Label label32 = this.Label12;
		size = new System.Drawing.Size(118, 16);
		label32.Size = size;
		this.Label12.TabIndex = 22;
		this.Label12.Text = "Max Speed (RPM)";
		this.TextBox8.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox8.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox21 = this.TextBox8;
		location = new System.Drawing.Point(162, 120);
		textBox21.Location = location;
		this.TextBox8.Name = "TextBox8";
		System.Windows.Forms.TextBox textBox22 = this.TextBox8;
		size = new System.Drawing.Size(61, 22);
		textBox22.Size = size;
		this.TextBox8.TabIndex = 21;
		this.TextBox8.Text = "1200";
		this.TextBox9.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox9.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox23 = this.TextBox9;
		location = new System.Drawing.Point(162, 92);
		textBox23.Location = location;
		this.TextBox9.Name = "TextBox9";
		System.Windows.Forms.TextBox textBox24 = this.TextBox9;
		size = new System.Drawing.Size(61, 22);
		textBox24.Size = size;
		this.TextBox9.TabIndex = 20;
		this.TextBox9.Text = "1300";
		this.TextBox10.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox10.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox25 = this.TextBox10;
		location = new System.Drawing.Point(162, 9);
		textBox25.Location = location;
		this.TextBox10.Name = "TextBox10";
		System.Windows.Forms.TextBox textBox26 = this.TextBox10;
		size = new System.Drawing.Size(61, 22);
		textBox26.Size = size;
		this.TextBox10.TabIndex = 19;
		this.TextBox10.Text = "16";
		this.Label13.AutoSize = true;
		this.Label13.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label13.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label33 = this.Label13;
		location = new System.Drawing.Point(6, 39);
		label33.Location = location;
		this.Label13.Name = "Label13";
		System.Windows.Forms.Label label34 = this.Label13;
		size = new System.Drawing.Size(61, 16);
		label34.Size = size;
		this.Label13.TabIndex = 18;
		this.Label13.Text = "Direction";
		this.ComboBox1.Cursor = System.Windows.Forms.Cursors.Arrow;
		this.ComboBox1.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		this.ComboBox1.FormattingEnabled = true;
		this.ComboBox1.Items.AddRange(new object[2] { "0", "1" });
		System.Windows.Forms.ComboBox comboBox5 = this.ComboBox1;
		location = new System.Drawing.Point(162, 37);
		comboBox5.Location = location;
		this.ComboBox1.Name = "ComboBox1";
		System.Windows.Forms.ComboBox comboBox6 = this.ComboBox1;
		size = new System.Drawing.Size(61, 21);
		comboBox6.Size = size;
		this.ComboBox1.TabIndex = 17;
		this.ComboBox1.Text = "0";
		this.Label14.AutoSize = true;
		this.Label14.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label14.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label35 = this.Label14;
		location = new System.Drawing.Point(6, 12);
		label35.Location = location;
		this.Label14.Name = "Label14";
		System.Windows.Forms.Label label36 = this.Label14;
		size = new System.Drawing.Size(70, 16);
		label36.Size = size;
		this.Label14.TabIndex = 16;
		this.Label14.Text = "Pole Pairs";
		this.MotorControl.BackColor = System.Drawing.SystemColors.ControlLight;
		this.MotorControl.Controls.Add(this.Label101);
		this.MotorControl.Controls.Add(this.TextBox42);
		this.MotorControl.Controls.Add(this.Label102);
		this.MotorControl.Controls.Add(this.TextBox43);
		this.MotorControl.Controls.Add(this.Label103);
		this.MotorControl.Controls.Add(this.TextBox47);
		this.MotorControl.Controls.Add(this.Label104);
		this.MotorControl.Controls.Add(this.TextBox48);
		this.MotorControl.Controls.Add(this.Label100);
		this.MotorControl.Controls.Add(this.Label99);
		this.MotorControl.Controls.Add(this.TextBox41);
		this.MotorControl.Controls.Add(this.Label98);
		this.MotorControl.Controls.Add(this.TextBox27);
		this.MotorControl.Controls.Add(this.Label97);
		this.MotorControl.Controls.Add(this.TextBox24);
		this.MotorControl.Controls.Add(this.Label96);
		this.MotorControl.Controls.Add(this.TextBox20);
		this.MotorControl.Controls.Add(this.Label95);
		this.MotorControl.Controls.Add(this.Label93);
		this.MotorControl.Controls.Add(this.TextBox17);
		this.MotorControl.Controls.Add(this.Label94);
		this.MotorControl.Controls.Add(this.TextBox19);
		this.MotorControl.Controls.Add(this.Label91);
		this.MotorControl.Controls.Add(this.TextBox15);
		this.MotorControl.Controls.Add(this.Label92);
		this.MotorControl.Controls.Add(this.TextBox16);
		this.MotorControl.Controls.Add(this.Label74);
		this.MotorControl.Controls.Add(this.TextBox45);
		this.MotorControl.Controls.Add(this.Label73);
		this.MotorControl.Controls.Add(this.TextBox44);
		System.Windows.Forms.TabPage motorControl = this.MotorControl;
		location = new System.Drawing.Point(4, 4);
		motorControl.Location = location;
		this.MotorControl.Name = "MotorControl";
		System.Windows.Forms.TabPage motorControl2 = this.MotorControl;
		size = new System.Drawing.Size(248, 502);
		motorControl2.Size = size;
		this.MotorControl.TabIndex = 5;
		this.MotorControl.Text = "MotorControl";
		this.Label101.AutoSize = true;
		this.Label101.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label101.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label37 = this.Label101;
		location = new System.Drawing.Point(6, 430);
		label37.Location = location;
		this.Label101.Name = "Label101";
		System.Windows.Forms.Label label38 = this.Label101;
		size = new System.Drawing.Size(114, 16);
		label38.Size = size;
		this.Label101.TabIndex = 69;
		this.Label101.Text = "SpdRamRate (%)";
		this.TextBox42.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox42.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox27 = this.TextBox42;
		location = new System.Drawing.Point(162, 427);
		textBox27.Location = location;
		this.TextBox42.Name = "TextBox42";
		System.Windows.Forms.TextBox textBox28 = this.TextBox42;
		size = new System.Drawing.Size(61, 22);
		textBox28.Size = size;
		this.TextBox42.TabIndex = 68;
		this.TextBox42.Text = "0";
		this.Label102.AutoSize = true;
		this.Label102.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label102.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label39 = this.Label102;
		location = new System.Drawing.Point(6, 402);
		label39.Location = location;
		this.Label102.Name = "Label102";
		System.Windows.Forms.Label label40 = this.Label102;
		size = new System.Drawing.Size(95, 16);
		label40.Size = size;
		this.Label102.TabIndex = 67;
		this.Label102.Text = "SpdFiltBW (%)";
		this.TextBox43.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox43.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox29 = this.TextBox43;
		location = new System.Drawing.Point(162, 399);
		textBox29.Location = location;
		this.TextBox43.Name = "TextBox43";
		System.Windows.Forms.TextBox textBox30 = this.TextBox43;
		size = new System.Drawing.Size(61, 22);
		textBox30.Size = size;
		this.TextBox43.TabIndex = 66;
		this.TextBox43.Text = "0";
		this.Label103.AutoSize = true;
		this.Label103.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label103.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label41 = this.Label103;
		location = new System.Drawing.Point(6, 374);
		label41.Location = location;
		this.Label103.Name = "Label103";
		System.Windows.Forms.Label label42 = this.Label103;
		size = new System.Drawing.Size(79, 16);
		label42.Size = size;
		this.Label103.TabIndex = 65;
		this.Label103.Text = "Kp Sreg (%)";
		this.TextBox47.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox47.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox31 = this.TextBox47;
		location = new System.Drawing.Point(162, 371);
		textBox31.Location = location;
		this.TextBox47.Name = "TextBox47";
		System.Windows.Forms.TextBox textBox32 = this.TextBox47;
		size = new System.Drawing.Size(61, 22);
		textBox32.Size = size;
		this.TextBox47.TabIndex = 64;
		this.TextBox47.Text = "0";
		this.Label104.AutoSize = true;
		this.Label104.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label104.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label43 = this.Label104;
		location = new System.Drawing.Point(6, 346);
		label43.Location = location;
		this.Label104.Name = "Label104";
		System.Windows.Forms.Label label44 = this.Label104;
		size = new System.Drawing.Size(77, 16);
		label44.Size = size;
		this.Label104.TabIndex = 63;
		this.Label104.Text = "Kx Sreg (%)";
		this.TextBox48.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox48.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox33 = this.TextBox48;
		location = new System.Drawing.Point(162, 343);
		textBox33.Location = location;
		this.TextBox48.Name = "TextBox48";
		System.Windows.Forms.TextBox textBox34 = this.TextBox48;
		size = new System.Drawing.Size(61, 22);
		textBox34.Size = size;
		this.TextBox48.TabIndex = 62;
		this.TextBox48.Text = "0";
		this.Label100.AutoSize = true;
		this.Label100.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label100.ForeColor = System.Drawing.Color.Blue;
		System.Windows.Forms.Label label45 = this.Label100;
		location = new System.Drawing.Point(6, 324);
		label45.Location = location;
		this.Label100.Name = "Label100";
		System.Windows.Forms.Label label46 = this.Label100;
		size = new System.Drawing.Size(224, 16);
		label46.Size = size;
		this.Label100.TabIndex = 61;
		this.Label100.Text = "Speed Loop Tune --------------------------";
		this.Label99.AutoSize = true;
		this.Label99.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label99.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label47 = this.Label99;
		location = new System.Drawing.Point(6, 291);
		label47.Location = location;
		this.Label99.Name = "Label99";
		System.Windows.Forms.Label label48 = this.Label99;
		size = new System.Drawing.Size(80, 16);
		label48.Size = size;
		this.Label99.TabIndex = 60;
		this.Label99.Text = "Vdq Lim (%)";
		this.TextBox41.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox41.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox35 = this.TextBox41;
		location = new System.Drawing.Point(162, 288);
		textBox35.Location = location;
		this.TextBox41.Name = "TextBox41";
		System.Windows.Forms.TextBox textBox36 = this.TextBox41;
		size = new System.Drawing.Size(61, 22);
		textBox36.Size = size;
		this.TextBox41.TabIndex = 59;
		this.TextBox41.Text = "0";
		this.Label98.AutoSize = true;
		this.Label98.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label98.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label49 = this.Label98;
		location = new System.Drawing.Point(6, 263);
		label49.Location = location;
		this.Label98.Name = "Label98";
		System.Windows.Forms.Label label50 = this.Label98;
		size = new System.Drawing.Size(73, 16);
		label50.Size = size;
		this.Label98.TabIndex = 58;
		this.Label98.Text = "Kp lreg (%)";
		this.TextBox27.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox27.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox37 = this.TextBox27;
		location = new System.Drawing.Point(162, 260);
		textBox37.Location = location;
		this.TextBox27.Name = "TextBox27";
		System.Windows.Forms.TextBox textBox38 = this.TextBox27;
		size = new System.Drawing.Size(61, 22);
		textBox38.Size = size;
		this.TextBox27.TabIndex = 57;
		this.TextBox27.Text = "0";
		this.Label97.AutoSize = true;
		this.Label97.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label97.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label51 = this.Label97;
		location = new System.Drawing.Point(6, 235);
		label51.Location = location;
		this.Label97.Name = "Label97";
		System.Windows.Forms.Label label52 = this.Label97;
		size = new System.Drawing.Size(83, 16);
		label52.Size = size;
		this.Label97.TabIndex = 56;
		this.Label97.Text = "Kp lregD (%)";
		this.TextBox24.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox24.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox39 = this.TextBox24;
		location = new System.Drawing.Point(162, 232);
		textBox39.Location = location;
		this.TextBox24.Name = "TextBox24";
		System.Windows.Forms.TextBox textBox40 = this.TextBox24;
		size = new System.Drawing.Size(61, 22);
		textBox40.Size = size;
		this.TextBox24.TabIndex = 55;
		this.TextBox24.Text = "0";
		this.Label96.AutoSize = true;
		this.Label96.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label96.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label53 = this.Label96;
		location = new System.Drawing.Point(6, 207);
		label53.Location = location;
		this.Label96.Name = "Label96";
		System.Windows.Forms.Label label54 = this.Label96;
		size = new System.Drawing.Size(71, 16);
		label54.Size = size;
		this.Label96.TabIndex = 54;
		this.Label96.Text = "Kx lreg (%)";
		this.TextBox20.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox20.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox41 = this.TextBox20;
		location = new System.Drawing.Point(162, 204);
		textBox41.Location = location;
		this.TextBox20.Name = "TextBox20";
		System.Windows.Forms.TextBox textBox42 = this.TextBox20;
		size = new System.Drawing.Size(61, 22);
		textBox42.Size = size;
		this.TextBox20.TabIndex = 53;
		this.TextBox20.Text = "0";
		this.Label95.AutoSize = true;
		this.Label95.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label95.ForeColor = System.Drawing.Color.Blue;
		System.Windows.Forms.Label label55 = this.Label95;
		location = new System.Drawing.Point(6, 185);
		label55.Location = location;
		this.Label95.Name = "Label95";
		System.Windows.Forms.Label label56 = this.Label95;
		size = new System.Drawing.Size(225, 16);
		label56.Size = size;
		this.Label95.TabIndex = 52;
		this.Label95.Text = "Current Loop Tune --------------------------";
		this.Label93.AutoSize = true;
		this.Label93.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label93.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label57 = this.Label93;
		location = new System.Drawing.Point(6, 152);
		label57.Location = location;
		this.Label93.Name = "Label93";
		System.Windows.Forms.Label label58 = this.Label93;
		size = new System.Drawing.Size(77, 16);
		label58.Size = size;
		this.Label93.TabIndex = 32;
		this.Label93.Text = "Start Kp (%)";
		this.TextBox17.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox17.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox43 = this.TextBox17;
		location = new System.Drawing.Point(162, 149);
		textBox43.Location = location;
		this.TextBox17.Name = "TextBox17";
		System.Windows.Forms.TextBox textBox44 = this.TextBox17;
		size = new System.Drawing.Size(61, 22);
		textBox44.Size = size;
		this.TextBox17.TabIndex = 31;
		this.TextBox17.Text = "0";
		this.Label94.AutoSize = true;
		this.Label94.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label94.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label59 = this.Label94;
		location = new System.Drawing.Point(6, 124);
		label59.Location = location;
		this.Label94.Name = "Label94";
		System.Windows.Forms.Label label60 = this.Label94;
		size = new System.Drawing.Size(72, 16);
		label60.Size = size;
		this.Label94.TabIndex = 30;
		this.Label94.Text = "Start Ki (%)";
		this.TextBox19.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox19.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox45 = this.TextBox19;
		location = new System.Drawing.Point(162, 121);
		textBox45.Location = location;
		this.TextBox19.Name = "TextBox19";
		System.Windows.Forms.TextBox textBox46 = this.TextBox19;
		size = new System.Drawing.Size(61, 22);
		textBox46.Size = size;
		this.TextBox19.TabIndex = 29;
		this.TextBox19.Text = "0";
		this.Label91.AutoSize = true;
		this.Label91.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label91.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label61 = this.Label91;
		location = new System.Drawing.Point(6, 96);
		label61.Location = location;
		this.Label91.Name = "Label91";
		System.Windows.Forms.Label label62 = this.Label91;
		size = new System.Drawing.Size(69, 16);
		label62.Size = size;
		this.Label91.TabIndex = 28;
		this.Label91.Text = "Vq Ext (%)";
		this.TextBox15.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox15.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox47 = this.TextBox15;
		location = new System.Drawing.Point(162, 93);
		textBox47.Location = location;
		this.TextBox15.Name = "TextBox15";
		System.Windows.Forms.TextBox textBox48 = this.TextBox15;
		size = new System.Drawing.Size(61, 22);
		textBox48.Size = size;
		this.TextBox15.TabIndex = 27;
		this.TextBox15.Text = "10";
		this.Label92.AutoSize = true;
		this.Label92.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label92.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label63 = this.Label92;
		location = new System.Drawing.Point(6, 68);
		label63.Location = location;
		this.Label92.Name = "Label92";
		System.Windows.Forms.Label label64 = this.Label92;
		size = new System.Drawing.Size(69, 16);
		label64.Size = size;
		this.Label92.TabIndex = 26;
		this.Label92.Text = "Vd Ext (%)";
		this.TextBox16.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox16.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox49 = this.TextBox16;
		location = new System.Drawing.Point(162, 65);
		textBox49.Location = location;
		this.TextBox16.Name = "TextBox16";
		System.Windows.Forms.TextBox textBox50 = this.TextBox16;
		size = new System.Drawing.Size(61, 22);
		textBox50.Size = size;
		this.TextBox16.TabIndex = 25;
		this.TextBox16.Text = "95";
		this.Label74.AutoSize = true;
		this.Label74.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label74.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label65 = this.Label74;
		location = new System.Drawing.Point(6, 40);
		label65.Location = location;
		this.Label74.Name = "Label74";
		System.Windows.Forms.Label label66 = this.Label74;
		size = new System.Drawing.Size(91, 16);
		label66.Size = size;
		this.Label74.TabIndex = 24;
		this.Label74.Text = "Iq Ref_Ext (%)";
		this.TextBox45.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox45.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox51 = this.TextBox45;
		location = new System.Drawing.Point(162, 37);
		textBox51.Location = location;
		this.TextBox45.Name = "TextBox45";
		System.Windows.Forms.TextBox textBox52 = this.TextBox45;
		size = new System.Drawing.Size(61, 22);
		textBox52.Size = size;
		this.TextBox45.TabIndex = 23;
		this.TextBox45.Text = "25";
		this.Label73.AutoSize = true;
		this.Label73.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label73.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label67 = this.Label73;
		location = new System.Drawing.Point(6, 12);
		label67.Location = location;
		this.Label73.Name = "Label73";
		System.Windows.Forms.Label label68 = this.Label73;
		size = new System.Drawing.Size(91, 16);
		label68.Size = size;
		this.Label73.TabIndex = 22;
		this.Label73.Text = "Id Ref_Ext (%)";
		this.TextBox44.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox44.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox53 = this.TextBox44;
		location = new System.Drawing.Point(162, 9);
		textBox53.Location = location;
		this.TextBox44.Name = "TextBox44";
		System.Windows.Forms.TextBox textBox54 = this.TextBox44;
		size = new System.Drawing.Size(61, 22);
		textBox54.Size = size;
		this.TextBox44.TabIndex = 21;
		this.TextBox44.Text = "80";
		this.ThottleSetup.AccessibleRole = System.Windows.Forms.AccessibleRole.None;
		this.ThottleSetup.BackColor = System.Drawing.SystemColors.ControlLight;
		this.ThottleSetup.Controls.Add(this.Label90);
		this.ThottleSetup.Controls.Add(this.Label89);
		this.ThottleSetup.Controls.Add(this.TextBox14);
		this.ThottleSetup.Controls.Add(this.Label64);
		this.ThottleSetup.Controls.Add(this.Label63);
		this.ThottleSetup.Controls.Add(this.Label62);
		this.ThottleSetup.Controls.Add(this.TextBox40);
		this.ThottleSetup.Controls.Add(this.TextBox39);
		this.ThottleSetup.Controls.Add(this.TextBox38);
		this.ThottleSetup.Controls.Add(this.Label61);
		this.ThottleSetup.Controls.Add(this.TextBox37);
		this.ThottleSetup.Controls.Add(this.Label60);
		this.ThottleSetup.Controls.Add(this.TextBox36);
		this.ThottleSetup.Controls.Add(this.TextBox35);
		this.ThottleSetup.Controls.Add(this.TextBox34);
		this.ThottleSetup.Controls.Add(this.Label59);
		this.ThottleSetup.Controls.Add(this.Label58);
		this.ThottleSetup.Controls.Add(this.Label57);
		this.ThottleSetup.Controls.Add(this.TextBox33);
		this.ThottleSetup.Controls.Add(this.Label56);
		this.ThottleSetup.Controls.Add(this.Label55);
		this.ThottleSetup.Controls.Add(this.TB_PCMaxTorque);
		this.ThottleSetup.Controls.Add(this.TB_PCMinTorque);
		this.ThottleSetup.Controls.Add(this.Label54);
		this.ThottleSetup.Controls.Add(this.Label53);
		this.ThottleSetup.Controls.Add(this.Label52);
		this.ThottleSetup.Controls.Add(this.TB_StartTorqe);
		this.ThottleSetup.Controls.Add(this.TB_ThrottleMaxVoltage);
		this.ThottleSetup.Controls.Add(this.TB_ThrottleStartVoltage);
		this.ThottleSetup.Controls.Add(this.Label51);
		this.ThottleSetup.Controls.Add(this.TB_ThrottleMinVoltage);
		System.Windows.Forms.TabPage thottleSetup = this.ThottleSetup;
		location = new System.Drawing.Point(4, 4);
		thottleSetup.Location = location;
		this.ThottleSetup.Name = "ThottleSetup";
		System.Windows.Forms.TabPage thottleSetup2 = this.ThottleSetup;
		size = new System.Drawing.Size(248, 502);
		thottleSetup2.Size = size;
		this.ThottleSetup.TabIndex = 4;
		this.ThottleSetup.Text = "ThottleSetup";
		this.Label90.AutoSize = true;
		this.Label90.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label90.ForeColor = System.Drawing.Color.Blue;
		System.Windows.Forms.Label label69 = this.Label90;
		location = new System.Drawing.Point(7, 312);
		label69.Location = location;
		this.Label90.Name = "Label90";
		System.Windows.Forms.Label label70 = this.Label90;
		size = new System.Drawing.Size(222, 16);
		label70.Size = size;
		this.Label90.TabIndex = 51;
		this.Label90.Text = "Gears Setup ----------------------------------";
		this.Label89.AutoSize = true;
		this.Label89.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label89.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label71 = this.Label89;
		location = new System.Drawing.Point(7, 362);
		label71.Location = location;
		this.Label89.Name = "Label89";
		System.Windows.Forms.Label label72 = this.Label89;
		size = new System.Drawing.Size(129, 16);
		label72.Size = size;
		this.Label89.TabIndex = 49;
		this.Label89.Text = "Low Speed Limit (%)";
		this.TextBox14.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox14.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox55 = this.TextBox14;
		location = new System.Drawing.Point(162, 359);
		textBox55.Location = location;
		this.TextBox14.Name = "TextBox14";
		System.Windows.Forms.TextBox textBox56 = this.TextBox14;
		size = new System.Drawing.Size(61, 22);
		textBox56.Size = size;
		this.TextBox14.TabIndex = 48;
		this.TextBox14.Text = "40";
		this.Label64.AutoSize = true;
		this.Label64.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label64.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label73 = this.Label64;
		location = new System.Drawing.Point(7, 446);
		label73.Location = location;
		this.Label64.Name = "Label64";
		System.Windows.Forms.Label label74 = this.Label64;
		size = new System.Drawing.Size(137, 16);
		label74.Size = size;
		this.Label64.TabIndex = 47;
		this.Label64.Text = "Sport Speed Limit (%)";
		this.Label63.AutoSize = true;
		this.Label63.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label63.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label75 = this.Label63;
		location = new System.Drawing.Point(7, 418);
		label75.Location = location;
		this.Label63.Name = "Label63";
		System.Windows.Forms.Label label76 = this.Label63;
		size = new System.Drawing.Size(133, 16);
		label76.Size = size;
		this.Label63.TabIndex = 46;
		this.Label63.Text = "High Speed Limit (%)";
		this.Label62.AutoSize = true;
		this.Label62.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label62.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label77 = this.Label62;
		location = new System.Drawing.Point(7, 390);
		label77.Location = location;
		this.Label62.Name = "Label62";
		System.Windows.Forms.Label label78 = this.Label62;
		size = new System.Drawing.Size(132, 16);
		label78.Size = size;
		this.Label62.TabIndex = 45;
		this.Label62.Text = "Med Speed Limit (%)";
		this.TextBox40.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox40.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox57 = this.TextBox40;
		location = new System.Drawing.Point(162, 443);
		textBox57.Location = location;
		this.TextBox40.Name = "TextBox40";
		System.Windows.Forms.TextBox textBox58 = this.TextBox40;
		size = new System.Drawing.Size(61, 22);
		textBox58.Size = size;
		this.TextBox40.TabIndex = 44;
		this.TextBox40.Text = "100";
		this.TextBox39.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox39.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox59 = this.TextBox39;
		location = new System.Drawing.Point(162, 415);
		textBox59.Location = location;
		this.TextBox39.Name = "TextBox39";
		System.Windows.Forms.TextBox textBox60 = this.TextBox39;
		size = new System.Drawing.Size(61, 22);
		textBox60.Size = size;
		this.TextBox39.TabIndex = 43;
		this.TextBox39.Text = "80";
		this.TextBox38.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox38.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox61 = this.TextBox38;
		location = new System.Drawing.Point(162, 387);
		textBox61.Location = location;
		this.TextBox38.Name = "TextBox38";
		System.Windows.Forms.TextBox textBox62 = this.TextBox38;
		size = new System.Drawing.Size(61, 22);
		textBox62.Size = size;
		this.TextBox38.TabIndex = 42;
		this.TextBox38.Text = "60";
		this.Label61.AutoSize = true;
		this.Label61.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label61.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label79 = this.Label61;
		location = new System.Drawing.Point(7, 334);
		label79.Location = location;
		this.Label61.Name = "Label61";
		System.Windows.Forms.Label label80 = this.Label61;
		size = new System.Drawing.Size(132, 16);
		label80.Size = size;
		this.Label61.TabIndex = 41;
		this.Label61.Text = "Auto Speed Limit (%)";
		this.TextBox37.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox37.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox63 = this.TextBox37;
		location = new System.Drawing.Point(162, 331);
		textBox63.Location = location;
		this.TextBox37.Name = "TextBox37";
		System.Windows.Forms.TextBox textBox64 = this.TextBox37;
		size = new System.Drawing.Size(61, 22);
		textBox64.Size = size;
		this.TextBox37.TabIndex = 40;
		this.TextBox37.Text = "80";
		this.Label60.AutoSize = true;
		this.Label60.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label60.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label81 = this.Label60;
		location = new System.Drawing.Point(7, 279);
		label81.Location = location;
		this.Label60.Name = "Label60";
		System.Windows.Forms.Label label82 = this.Label60;
		size = new System.Drawing.Size(143, 16);
		label82.Size = size;
		this.Label60.TabIndex = 39;
		this.Label60.Text = "Regeneration Limit (%)";
		this.TextBox36.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox36.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox65 = this.TextBox36;
		location = new System.Drawing.Point(162, 276);
		textBox65.Location = location;
		this.TextBox36.Name = "TextBox36";
		System.Windows.Forms.TextBox textBox66 = this.TextBox36;
		size = new System.Drawing.Size(61, 22);
		textBox66.Size = size;
		this.TextBox36.TabIndex = 38;
		this.TextBox36.Text = "25";
		this.TextBox35.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox35.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox67 = this.TextBox35;
		location = new System.Drawing.Point(162, 248);
		textBox67.Location = location;
		this.TextBox35.Name = "TextBox35";
		System.Windows.Forms.TextBox textBox68 = this.TextBox35;
		size = new System.Drawing.Size(61, 22);
		textBox68.Size = size;
		this.TextBox35.TabIndex = 37;
		this.TextBox35.Text = "50";
		this.TextBox34.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox34.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox69 = this.TextBox34;
		location = new System.Drawing.Point(162, 220);
		textBox69.Location = location;
		this.TextBox34.Name = "TextBox34";
		System.Windows.Forms.TextBox textBox70 = this.TextBox34;
		size = new System.Drawing.Size(61, 22);
		textBox70.Size = size;
		this.TextBox34.TabIndex = 36;
		this.TextBox34.Text = "50";
		this.Label59.AutoSize = true;
		this.Label59.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label59.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label83 = this.Label59;
		location = new System.Drawing.Point(6, 223);
		label83.Location = location;
		this.Label59.Name = "Label59";
		System.Windows.Forms.Label label84 = this.Label59;
		size = new System.Drawing.Size(105, 16);
		label84.Size = size;
		this.Label59.TabIndex = 35;
		this.Label59.Text = "Rate of Rise (%)";
		this.Label58.AutoSize = true;
		this.Label58.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label58.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label85 = this.Label58;
		location = new System.Drawing.Point(7, 251);
		label85.Location = location;
		this.Label58.Name = "Label58";
		System.Windows.Forms.Label label86 = this.Label58;
		size = new System.Drawing.Size(123, 16);
		label86.Size = size;
		this.Label58.TabIndex = 34;
		this.Label58.Text = "Rate of Decline (%)";
		this.Label57.AutoSize = true;
		this.Label57.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label57.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label87 = this.Label57;
		location = new System.Drawing.Point(6, 195);
		label87.Location = location;
		this.Label57.Name = "Label57";
		System.Windows.Forms.Label label88 = this.Label57;
		size = new System.Drawing.Size(153, 16);
		label88.Size = size;
		this.Label57.TabIndex = 33;
		this.Label57.Text = "Combinative Torque (%)";
		this.TextBox33.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox33.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox71 = this.TextBox33;
		location = new System.Drawing.Point(162, 192);
		textBox71.Location = location;
		this.TextBox33.Name = "TextBox33";
		System.Windows.Forms.TextBox textBox72 = this.TextBox33;
		size = new System.Drawing.Size(61, 22);
		textBox72.Size = size;
		this.TextBox33.TabIndex = 32;
		this.TextBox33.Text = "50";
		this.Label56.AutoSize = true;
		this.Label56.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label56.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label89 = this.Label56;
		location = new System.Drawing.Point(6, 164);
		label89.Location = location;
		this.Label56.Name = "Label56";
		System.Windows.Forms.Label label90 = this.Label56;
		size = new System.Drawing.Size(103, 16);
		label90.Size = size;
		this.Label56.TabIndex = 31;
		this.Label56.Text = "Max Torque (%)";
		this.Label55.AutoSize = true;
		this.Label55.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label55.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label91 = this.Label55;
		location = new System.Drawing.Point(6, 139);
		label91.Location = location;
		this.Label55.Name = "Label55";
		System.Windows.Forms.Label label92 = this.Label55;
		size = new System.Drawing.Size(99, 16);
		label92.Size = size;
		this.Label55.TabIndex = 30;
		this.Label55.Text = "Min Torque (%)";
		this.TB_PCMaxTorque.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_PCMaxTorque.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_PCMaxTorque = this.TB_PCMaxTorque;
		location = new System.Drawing.Point(162, 164);
		tB_PCMaxTorque.Location = location;
		this.TB_PCMaxTorque.Name = "TB_PCMaxTorque";
		System.Windows.Forms.TextBox tB_PCMaxTorque2 = this.TB_PCMaxTorque;
		size = new System.Drawing.Size(61, 22);
		tB_PCMaxTorque2.Size = size;
		this.TB_PCMaxTorque.TabIndex = 29;
		this.TB_PCMaxTorque.Text = "80";
		this.TB_PCMinTorque.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_PCMinTorque.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_PCMinTorque = this.TB_PCMinTorque;
		location = new System.Drawing.Point(162, 136);
		tB_PCMinTorque.Location = location;
		this.TB_PCMinTorque.Name = "TB_PCMinTorque";
		System.Windows.Forms.TextBox tB_PCMinTorque2 = this.TB_PCMinTorque;
		size = new System.Drawing.Size(61, 22);
		tB_PCMinTorque2.Size = size;
		this.TB_PCMinTorque.TabIndex = 28;
		this.TB_PCMinTorque.Text = "20";
		this.Label54.AutoSize = true;
		this.Label54.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label54.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label93 = this.Label54;
		location = new System.Drawing.Point(6, 111);
		label93.Location = location;
		this.Label54.Name = "Label54";
		System.Windows.Forms.Label label94 = this.Label54;
		size = new System.Drawing.Size(105, 16);
		label94.Size = size;
		this.Label54.TabIndex = 27;
		this.Label54.Text = "Start Torque (%)";
		this.Label53.AutoSize = true;
		this.Label53.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label53.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label95 = this.Label53;
		location = new System.Drawing.Point(6, 68);
		label95.Location = location;
		this.Label53.Name = "Label53";
		System.Windows.Forms.Label label96 = this.Label53;
		size = new System.Drawing.Size(151, 16);
		label96.Size = size;
		this.Label53.TabIndex = 26;
		this.Label53.Text = "Throttle Max Voltage (V)";
		this.Label52.AutoSize = true;
		this.Label52.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label52.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label97 = this.Label52;
		location = new System.Drawing.Point(6, 40);
		label97.Location = location;
		this.Label52.Name = "Label52";
		System.Windows.Forms.Label label98 = this.Label52;
		size = new System.Drawing.Size(153, 16);
		label98.Size = size;
		this.Label52.TabIndex = 25;
		this.Label52.Text = "Throttle Start Voltage (V)";
		this.TB_StartTorqe.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_StartTorqe.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_StartTorqe = this.TB_StartTorqe;
		location = new System.Drawing.Point(162, 108);
		tB_StartTorqe.Location = location;
		this.TB_StartTorqe.Name = "TB_StartTorqe";
		System.Windows.Forms.TextBox tB_StartTorqe2 = this.TB_StartTorqe;
		size = new System.Drawing.Size(61, 22);
		tB_StartTorqe2.Size = size;
		this.TB_StartTorqe.TabIndex = 24;
		this.TB_StartTorqe.Text = "45";
		this.TB_ThrottleMaxVoltage.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_ThrottleMaxVoltage.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_ThrottleMaxVoltage = this.TB_ThrottleMaxVoltage;
		location = new System.Drawing.Point(162, 65);
		tB_ThrottleMaxVoltage.Location = location;
		this.TB_ThrottleMaxVoltage.Name = "TB_ThrottleMaxVoltage";
		System.Windows.Forms.TextBox tB_ThrottleMaxVoltage2 = this.TB_ThrottleMaxVoltage;
		size = new System.Drawing.Size(61, 22);
		tB_ThrottleMaxVoltage2.Size = size;
		this.TB_ThrottleMaxVoltage.TabIndex = 23;
		this.TB_ThrottleMaxVoltage.Text = "4.8";
		this.TB_ThrottleStartVoltage.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_ThrottleStartVoltage.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_ThrottleStartVoltage = this.TB_ThrottleStartVoltage;
		location = new System.Drawing.Point(162, 37);
		tB_ThrottleStartVoltage.Location = location;
		this.TB_ThrottleStartVoltage.Name = "TB_ThrottleStartVoltage";
		System.Windows.Forms.TextBox tB_ThrottleStartVoltage2 = this.TB_ThrottleStartVoltage;
		size = new System.Drawing.Size(61, 22);
		tB_ThrottleStartVoltage2.Size = size;
		this.TB_ThrottleStartVoltage.TabIndex = 22;
		this.TB_ThrottleStartVoltage.Text = "1.0";
		this.Label51.AutoSize = true;
		this.Label51.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label51.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label99 = this.Label51;
		location = new System.Drawing.Point(6, 12);
		label99.Location = location;
		this.Label51.Name = "Label51";
		System.Windows.Forms.Label label100 = this.Label51;
		size = new System.Drawing.Size(147, 16);
		label100.Size = size;
		this.Label51.TabIndex = 21;
		this.Label51.Text = "Throttle Min Voltage (V)";
		this.TB_ThrottleMinVoltage.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_ThrottleMinVoltage.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_ThrottleMinVoltage = this.TB_ThrottleMinVoltage;
		location = new System.Drawing.Point(162, 9);
		tB_ThrottleMinVoltage.Location = location;
		this.TB_ThrottleMinVoltage.Name = "TB_ThrottleMinVoltage";
		System.Windows.Forms.TextBox tB_ThrottleMinVoltage2 = this.TB_ThrottleMinVoltage;
		size = new System.Drawing.Size(61, 22);
		tB_ThrottleMinVoltage2.Size = size;
		this.TB_ThrottleMinVoltage.TabIndex = 20;
		this.TB_ThrottleMinVoltage.Text = "0.8";
		this.OperateStatus.BackColor = System.Drawing.SystemColors.ControlLight;
		this.OperateStatus.Controls.Add(this.Label105);
		this.OperateStatus.Controls.Add(this.TextBox49);
		this.OperateStatus.Controls.Add(this.Label30);
		this.OperateStatus.Controls.Add(this.Label29);
		this.OperateStatus.Controls.Add(this.Label28);
		this.OperateStatus.Controls.Add(this.Label27);
		this.OperateStatus.Controls.Add(this.TextBox26);
		this.OperateStatus.Controls.Add(this.TextBox25);
		this.OperateStatus.Controls.Add(this.TB_ThrottleVoltage);
		this.OperateStatus.Controls.Add(this.TextBox23);
		this.OperateStatus.Controls.Add(this.Label26);
		this.OperateStatus.Controls.Add(this.TextBox22);
		this.OperateStatus.Controls.Add(this.Label25);
		this.OperateStatus.Controls.Add(this.Label24);
		this.OperateStatus.Controls.Add(this.Label23);
		this.OperateStatus.Controls.Add(this.Label22);
		this.OperateStatus.Controls.Add(this.Label21);
		this.OperateStatus.Controls.Add(this.Label20);
		this.OperateStatus.Controls.Add(this.Label19);
		this.OperateStatus.Controls.Add(this.TextBox21);
		this.OperateStatus.Controls.Add(this.TB_MosfetTemp);
		this.OperateStatus.Controls.Add(this.TB_MCUTemp);
		this.OperateStatus.Controls.Add(this.TextBox18);
		this.OperateStatus.Controls.Add(this.TB_PhaseCurrent);
		this.OperateStatus.Controls.Add(this.TB_DCBusCurrent);
		this.OperateStatus.Controls.Add(this.TB_DCBusVoltage);
		this.OperateStatus.Controls.Add(this.TB_MotorSpeed);
		this.OperateStatus.Controls.Add(this.Label18);
		System.Windows.Forms.TabPage operateStatus = this.OperateStatus;
		location = new System.Drawing.Point(4, 4);
		operateStatus.Location = location;
		this.OperateStatus.Name = "OperateStatus";
		System.Windows.Forms.TabPage operateStatus2 = this.OperateStatus;
		size = new System.Drawing.Size(248, 502);
		operateStatus2.Size = size;
		this.OperateStatus.TabIndex = 2;
		this.OperateStatus.Text = "OperateStatus";
		this.Label105.AutoSize = true;
		this.Label105.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label105.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label101 = this.Label105;
		location = new System.Drawing.Point(6, 406);
		label101.Location = location;
		this.Label105.Name = "Label105";
		System.Windows.Forms.Label label102 = this.Label105;
		size = new System.Drawing.Size(74, 16);
		label102.Size = size;
		this.Label105.TabIndex = 46;
		this.Label105.Text = "Prak Mode";
		this.TextBox49.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox49.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox73 = this.TextBox49;
		location = new System.Drawing.Point(162, 403);
		textBox73.Location = location;
		this.TextBox49.Name = "TextBox49";
		this.TextBox49.ReadOnly = true;
		System.Windows.Forms.TextBox textBox74 = this.TextBox49;
		size = new System.Drawing.Size(61, 22);
		textBox74.Size = size;
		this.TextBox49.TabIndex = 45;
		this.TextBox49.Text = "OFF";
		this.Label30.AutoSize = true;
		this.Label30.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label30.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label103 = this.Label30;
		location = new System.Drawing.Point(6, 378);
		label103.Location = location;
		this.Label30.Name = "Label30";
		System.Windows.Forms.Label label104 = this.Label30;
		size = new System.Drawing.Size(71, 16);
		label104.Size = size;
		this.Label30.TabIndex = 44;
		this.Label30.Text = "Low Brake";
		this.Label29.AutoSize = true;
		this.Label29.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label29.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label105 = this.Label29;
		location = new System.Drawing.Point(6, 350);
		label105.Location = location;
		this.Label29.Name = "Label29";
		System.Windows.Forms.Label label106 = this.Label29;
		size = new System.Drawing.Size(75, 16);
		label106.Size = size;
		this.Label29.TabIndex = 43;
		this.Label29.Text = "High Brake";
		this.Label28.AutoSize = true;
		this.Label28.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label28.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label107 = this.Label28;
		location = new System.Drawing.Point(6, 322);
		label107.Location = location;
		this.Label28.Name = "Label28";
		System.Windows.Forms.Label label108 = this.Label28;
		size = new System.Drawing.Size(123, 16);
		label108.Size = size;
		this.Label28.TabIndex = 42;
		this.Label28.Text = "Throttle Voltage (V)";
		this.Label27.AutoSize = true;
		this.Label27.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label27.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label109 = this.Label27;
		location = new System.Drawing.Point(6, 294);
		label109.Location = location;
		this.Label27.Name = "Label27";
		System.Windows.Forms.Label label110 = this.Label27;
		size = new System.Drawing.Size(45, 16);
		label110.Size = size;
		this.Label27.TabIndex = 41;
		this.Label27.Text = "Gears";
		this.TextBox26.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox26.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox75 = this.TextBox26;
		location = new System.Drawing.Point(162, 375);
		textBox75.Location = location;
		this.TextBox26.Name = "TextBox26";
		this.TextBox26.ReadOnly = true;
		System.Windows.Forms.TextBox textBox76 = this.TextBox26;
		size = new System.Drawing.Size(61, 22);
		textBox76.Size = size;
		this.TextBox26.TabIndex = 40;
		this.TextBox26.Text = "OFF";
		this.TextBox25.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox25.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox77 = this.TextBox25;
		location = new System.Drawing.Point(162, 347);
		textBox77.Location = location;
		this.TextBox25.Name = "TextBox25";
		this.TextBox25.ReadOnly = true;
		System.Windows.Forms.TextBox textBox78 = this.TextBox25;
		size = new System.Drawing.Size(61, 22);
		textBox78.Size = size;
		this.TextBox25.TabIndex = 39;
		this.TextBox25.Text = "OFF";
		this.TB_ThrottleVoltage.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_ThrottleVoltage.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_ThrottleVoltage = this.TB_ThrottleVoltage;
		location = new System.Drawing.Point(162, 319);
		tB_ThrottleVoltage.Location = location;
		this.TB_ThrottleVoltage.Name = "TB_ThrottleVoltage";
		this.TB_ThrottleVoltage.ReadOnly = true;
		System.Windows.Forms.TextBox tB_ThrottleVoltage2 = this.TB_ThrottleVoltage;
		size = new System.Drawing.Size(61, 22);
		tB_ThrottleVoltage2.Size = size;
		this.TB_ThrottleVoltage.TabIndex = 38;
		this.TB_ThrottleVoltage.Text = "5.0";
		this.TextBox23.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox23.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox79 = this.TextBox23;
		location = new System.Drawing.Point(162, 291);
		textBox79.Location = location;
		this.TextBox23.Name = "TextBox23";
		this.TextBox23.ReadOnly = true;
		System.Windows.Forms.TextBox textBox80 = this.TextBox23;
		size = new System.Drawing.Size(61, 22);
		textBox80.Size = size;
		this.TextBox23.TabIndex = 37;
		this.TextBox23.Text = "AUTO";
		this.Label26.AutoSize = true;
		this.Label26.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label26.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label111 = this.Label26;
		location = new System.Drawing.Point(6, 251);
		label111.Location = location;
		this.Label26.Name = "Label26";
		System.Windows.Forms.Label label112 = this.Label26;
		size = new System.Drawing.Size(108, 16);
		label112.Size = size;
		this.Label26.TabIndex = 36;
		this.Label26.Text = "MCU Voltage (V)";
		this.TextBox22.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox22.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox81 = this.TextBox22;
		location = new System.Drawing.Point(162, 248);
		textBox81.Location = location;
		this.TextBox22.Name = "TextBox22";
		this.TextBox22.ReadOnly = true;
		System.Windows.Forms.TextBox textBox82 = this.TextBox22;
		size = new System.Drawing.Size(61, 22);
		textBox82.Size = size;
		this.TextBox22.TabIndex = 35;
		this.TextBox22.Text = "5.0";
		this.Label25.AutoSize = true;
		this.Label25.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label25.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label113 = this.Label25;
		location = new System.Drawing.Point(6, 223);
		label113.Location = location;
		this.Label25.Name = "Label25";
		System.Windows.Forms.Label label114 = this.Label25;
		size = new System.Drawing.Size(142, 16);
		label114.Size = size;
		this.Label25.TabIndex = 34;
		this.Label25.Text = "Gate Drive Voltage (V)";
		this.Label24.AutoSize = true;
		this.Label24.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label24.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label115 = this.Label24;
		location = new System.Drawing.Point(6, 195);
		label115.Location = location;
		this.Label24.Name = "Label24";
		System.Windows.Forms.Label label116 = this.Label24;
		size = new System.Drawing.Size(110, 16);
		label116.Size = size;
		this.Label24.TabIndex = 33;
		this.Label24.Text = "Mosfet Temp. (C)";
		this.Label23.AutoSize = true;
		this.Label23.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label23.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label117 = this.Label23;
		location = new System.Drawing.Point(6, 167);
		label117.Location = location;
		this.Label23.Name = "Label23";
		System.Windows.Forms.Label label118 = this.Label23;
		size = new System.Drawing.Size(100, 16);
		label118.Size = size;
		this.Label23.TabIndex = 32;
		this.Label23.Text = "MCU Temp. (C)";
		this.Label22.AutoSize = true;
		this.Label22.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label22.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label119 = this.Label22;
		location = new System.Drawing.Point(6, 124);
		label119.Location = location;
		this.Label22.Name = "Label22";
		System.Windows.Forms.Label label120 = this.Label22;
		size = new System.Drawing.Size(104, 16);
		label120.Size = size;
		this.Label22.TabIndex = 31;
		this.Label22.Text = "Motor Temp. (C)";
		this.Label21.AutoSize = true;
		this.Label21.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label21.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label121 = this.Label21;
		location = new System.Drawing.Point(6, 96);
		label121.Location = location;
		this.Label21.Name = "Label21";
		System.Windows.Forms.Label label122 = this.Label21;
		size = new System.Drawing.Size(112, 16);
		label122.Size = size;
		this.Label21.TabIndex = 30;
		this.Label21.Text = "Phase Current (A)";
		this.Label20.AutoSize = true;
		this.Label20.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label20.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label123 = this.Label20;
		location = new System.Drawing.Point(6, 68);
		label123.Location = location;
		this.Label20.Name = "Label20";
		System.Windows.Forms.Label label124 = this.Label20;
		size = new System.Drawing.Size(118, 16);
		label124.Size = size;
		this.Label20.TabIndex = 29;
		this.Label20.Text = "DC Bus Current (A)";
		this.Label19.AutoSize = true;
		this.Label19.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label19.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label125 = this.Label19;
		location = new System.Drawing.Point(6, 40);
		label125.Location = location;
		this.Label19.Name = "Label19";
		System.Windows.Forms.Label label126 = this.Label19;
		size = new System.Drawing.Size(123, 16);
		label126.Size = size;
		this.Label19.TabIndex = 28;
		this.Label19.Text = "DC Bus Voltage (V)";
		this.TextBox21.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox21.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox83 = this.TextBox21;
		location = new System.Drawing.Point(162, 220);
		textBox83.Location = location;
		this.TextBox21.Name = "TextBox21";
		this.TextBox21.ReadOnly = true;
		System.Windows.Forms.TextBox textBox84 = this.TextBox21;
		size = new System.Drawing.Size(61, 22);
		textBox84.Size = size;
		this.TextBox21.TabIndex = 27;
		this.TextBox21.Text = "12.0";
		this.TB_MosfetTemp.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_MosfetTemp.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_MosfetTemp = this.TB_MosfetTemp;
		location = new System.Drawing.Point(162, 192);
		tB_MosfetTemp.Location = location;
		this.TB_MosfetTemp.Name = "TB_MosfetTemp";
		this.TB_MosfetTemp.ReadOnly = true;
		System.Windows.Forms.TextBox tB_MosfetTemp2 = this.TB_MosfetTemp;
		size = new System.Drawing.Size(61, 22);
		tB_MosfetTemp2.Size = size;
		this.TB_MosfetTemp.TabIndex = 26;
		this.TB_MosfetTemp.Text = "35.0";
		this.TB_MCUTemp.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_MCUTemp.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_MCUTemp = this.TB_MCUTemp;
		location = new System.Drawing.Point(162, 164);
		tB_MCUTemp.Location = location;
		this.TB_MCUTemp.Name = "TB_MCUTemp";
		this.TB_MCUTemp.ReadOnly = true;
		System.Windows.Forms.TextBox tB_MCUTemp2 = this.TB_MCUTemp;
		size = new System.Drawing.Size(61, 22);
		tB_MCUTemp2.Size = size;
		this.TB_MCUTemp.TabIndex = 25;
		this.TB_MCUTemp.Text = "32.0";
		this.TextBox18.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TextBox18.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox textBox85 = this.TextBox18;
		location = new System.Drawing.Point(162, 121);
		textBox85.Location = location;
		this.TextBox18.Name = "TextBox18";
		this.TextBox18.ReadOnly = true;
		System.Windows.Forms.TextBox textBox86 = this.TextBox18;
		size = new System.Drawing.Size(61, 22);
		textBox86.Size = size;
		this.TextBox18.TabIndex = 24;
		this.TextBox18.Text = "-";
		this.TB_PhaseCurrent.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_PhaseCurrent.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_PhaseCurrent = this.TB_PhaseCurrent;
		location = new System.Drawing.Point(162, 93);
		tB_PhaseCurrent.Location = location;
		this.TB_PhaseCurrent.Name = "TB_PhaseCurrent";
		this.TB_PhaseCurrent.ReadOnly = true;
		System.Windows.Forms.TextBox tB_PhaseCurrent2 = this.TB_PhaseCurrent;
		size = new System.Drawing.Size(61, 22);
		tB_PhaseCurrent2.Size = size;
		this.TB_PhaseCurrent.TabIndex = 23;
		this.TB_PhaseCurrent.Text = "80.5";
		this.TB_DCBusCurrent.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_DCBusCurrent.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_DCBusCurrent = this.TB_DCBusCurrent;
		location = new System.Drawing.Point(162, 65);
		tB_DCBusCurrent.Location = location;
		this.TB_DCBusCurrent.Name = "TB_DCBusCurrent";
		this.TB_DCBusCurrent.ReadOnly = true;
		System.Windows.Forms.TextBox tB_DCBusCurrent2 = this.TB_DCBusCurrent;
		size = new System.Drawing.Size(61, 22);
		tB_DCBusCurrent2.Size = size;
		this.TB_DCBusCurrent.TabIndex = 22;
		this.TB_DCBusCurrent.Text = "20.0";
		this.TB_DCBusVoltage.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_DCBusVoltage.ForeColor = System.Drawing.Color.FromArgb(0, 0, 192);
		System.Windows.Forms.TextBox tB_DCBusVoltage = this.TB_DCBusVoltage;
		location = new System.Drawing.Point(162, 37);
		tB_DCBusVoltage.Location = location;
		this.TB_DCBusVoltage.Name = "TB_DCBusVoltage";
		this.TB_DCBusVoltage.ReadOnly = true;
		System.Windows.Forms.TextBox tB_DCBusVoltage2 = this.TB_DCBusVoltage;
		size = new System.Drawing.Size(61, 22);
		tB_DCBusVoltage2.Size = size;
		this.TB_DCBusVoltage.TabIndex = 21;
		this.TB_DCBusVoltage.Text = "72.0";
		this.TB_MotorSpeed.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.TB_MotorSpeed.ForeColor = System.Drawing.Color.FromArgb(0, 0, 64);
		System.Windows.Forms.TextBox tB_MotorSpeed = this.TB_MotorSpeed;
		location = new System.Drawing.Point(162, 9);
		tB_MotorSpeed.Location = location;
		this.TB_MotorSpeed.Name = "TB_MotorSpeed";
		this.TB_MotorSpeed.ReadOnly = true;
		System.Windows.Forms.TextBox tB_MotorSpeed2 = this.TB_MotorSpeed;
		size = new System.Drawing.Size(61, 22);
		tB_MotorSpeed2.Size = size;
		this.TB_MotorSpeed.TabIndex = 20;
		this.TB_MotorSpeed.Text = "1200";
		this.Label18.AutoSize = true;
		this.Label18.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label18.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label127 = this.Label18;
		location = new System.Drawing.Point(6, 12);
		label127.Location = location;
		this.Label18.Name = "Label18";
		System.Windows.Forms.Label label128 = this.Label18;
		size = new System.Drawing.Size(127, 16);
		label128.Size = size;
		this.Label18.TabIndex = 5;
		this.Label18.Text = "Motor Speed (RPM)";
		this.ErrorStatus.BackColor = System.Drawing.SystemColors.ControlLight;
		this.ErrorStatus.Controls.Add(this.Label108);
		this.ErrorStatus.Controls.Add(this.Label109);
		this.ErrorStatus.Controls.Add(this.Label106);
		this.ErrorStatus.Controls.Add(this.Label107);
		this.ErrorStatus.Controls.Add(this.Label86);
		this.ErrorStatus.Controls.Add(this.Label85);
		this.ErrorStatus.Controls.Add(this.Label84);
		this.ErrorStatus.Controls.Add(this.Label83);
		this.ErrorStatus.Controls.Add(this.Label82);
		this.ErrorStatus.Controls.Add(this.Label81);
		this.ErrorStatus.Controls.Add(this.Label80);
		this.ErrorStatus.Controls.Add(this.Label79);
		this.ErrorStatus.Controls.Add(this.Label78);
		this.ErrorStatus.Controls.Add(this.Label77);
		this.ErrorStatus.Controls.Add(this.Label76);
		this.ErrorStatus.Controls.Add(this.Label72);
		this.ErrorStatus.Controls.Add(this.Label71);
		this.ErrorStatus.Controls.Add(this.Label70);
		this.ErrorStatus.Controls.Add(this.Label69);
		this.ErrorStatus.Controls.Add(this.Label68);
		this.ErrorStatus.Controls.Add(this.Label66);
		this.ErrorStatus.Controls.Add(this.Label47);
		this.ErrorStatus.Controls.Add(this.Label34);
		this.ErrorStatus.Controls.Add(this.Label33);
		this.ErrorStatus.Controls.Add(this.Label32);
		this.ErrorStatus.Controls.Add(this.Label65);
		System.Windows.Forms.TabPage errorStatus = this.ErrorStatus;
		location = new System.Drawing.Point(4, 4);
		errorStatus.Location = location;
		this.ErrorStatus.Name = "ErrorStatus";
		System.Windows.Forms.TabPage errorStatus2 = this.ErrorStatus;
		size = new System.Drawing.Size(248, 502);
		errorStatus2.Size = size;
		this.ErrorStatus.TabIndex = 3;
		this.ErrorStatus.Text = "ErrorStatus";
		this.Label108.BackColor = System.Drawing.SystemColors.Control;
		this.Label108.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label108.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label108.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label129 = this.Label108;
		location = new System.Drawing.Point(162, 348);
		label129.Location = location;
		this.Label108.Name = "Label108";
		System.Windows.Forms.Label label130 = this.Label108;
		size = new System.Drawing.Size(61, 20);
		label130.Size = size;
		this.Label108.TabIndex = 78;
		this.Label108.Text = "OFF";
		this.Label108.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label109.AutoSize = true;
		this.Label109.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label109.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label131 = this.Label109;
		location = new System.Drawing.Point(6, 350);
		label131.Location = location;
		this.Label109.Name = "Label109";
		System.Windows.Forms.Label label132 = this.Label109;
		size = new System.Drawing.Size(121, 16);
		label132.Size = size;
		this.Label109.TabIndex = 77;
		this.Label109.Text = "Soft Under Voltage";
		this.Label106.BackColor = System.Drawing.SystemColors.Control;
		this.Label106.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label106.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label106.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label133 = this.Label106;
		location = new System.Drawing.Point(162, 319);
		label133.Location = location;
		this.Label106.Name = "Label106";
		System.Windows.Forms.Label label134 = this.Label106;
		size = new System.Drawing.Size(61, 20);
		label134.Size = size;
		this.Label106.TabIndex = 76;
		this.Label106.Text = "OFF";
		this.Label106.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label107.AutoSize = true;
		this.Label107.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label107.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label135 = this.Label107;
		location = new System.Drawing.Point(6, 321);
		label135.Location = location;
		this.Label107.Name = "Label107";
		System.Windows.Forms.Label label136 = this.Label107;
		size = new System.Drawing.Size(132, 16);
		label136.Size = size;
		this.Label107.TabIndex = 75;
		this.Label107.Text = "Soft Motor Over Heat";
		this.Label86.BackColor = System.Drawing.SystemColors.Control;
		this.Label86.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label86.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label86.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label137 = this.Label86;
		location = new System.Drawing.Point(162, 290);
		label137.Location = location;
		this.Label86.Name = "Label86";
		System.Windows.Forms.Label label138 = this.Label86;
		size = new System.Drawing.Size(61, 20);
		label138.Size = size;
		this.Label86.TabIndex = 74;
		this.Label86.Text = "OFF";
		this.Label86.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label85.BackColor = System.Drawing.SystemColors.Control;
		this.Label85.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label85.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label85.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label139 = this.Label85;
		location = new System.Drawing.Point(162, 10);
		label139.Location = location;
		this.Label85.Name = "Label85";
		System.Windows.Forms.Label label140 = this.Label85;
		size = new System.Drawing.Size(61, 20);
		label140.Size = size;
		this.Label85.TabIndex = 73;
		this.Label85.Text = "0";
		this.Label85.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label84.BackColor = System.Drawing.SystemColors.Control;
		this.Label84.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label84.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label84.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label141 = this.Label84;
		location = new System.Drawing.Point(162, 234);
		label141.Location = location;
		this.Label84.Name = "Label84";
		System.Windows.Forms.Label label142 = this.Label84;
		size = new System.Drawing.Size(61, 20);
		label142.Size = size;
		this.Label84.TabIndex = 72;
		this.Label84.Text = "OFF";
		this.Label84.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label83.BackColor = System.Drawing.SystemColors.Control;
		this.Label83.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label83.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label83.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label143 = this.Label83;
		location = new System.Drawing.Point(162, 206);
		label143.Location = location;
		this.Label83.Name = "Label83";
		System.Windows.Forms.Label label144 = this.Label83;
		size = new System.Drawing.Size(61, 20);
		label144.Size = size;
		this.Label83.TabIndex = 71;
		this.Label83.Text = "OFF";
		this.Label83.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label82.BackColor = System.Drawing.SystemColors.Control;
		this.Label82.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label82.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label82.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label145 = this.Label82;
		location = new System.Drawing.Point(162, 178);
		label145.Location = location;
		this.Label82.Name = "Label82";
		System.Windows.Forms.Label label146 = this.Label82;
		size = new System.Drawing.Size(61, 20);
		label146.Size = size;
		this.Label82.TabIndex = 70;
		this.Label82.Text = "OFF";
		this.Label82.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label81.BackColor = System.Drawing.SystemColors.Control;
		this.Label81.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label81.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label81.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label147 = this.Label81;
		location = new System.Drawing.Point(162, 150);
		label147.Location = location;
		this.Label81.Name = "Label81";
		System.Windows.Forms.Label label148 = this.Label81;
		size = new System.Drawing.Size(61, 20);
		label148.Size = size;
		this.Label81.TabIndex = 69;
		this.Label81.Text = "OFF";
		this.Label81.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label80.BackColor = System.Drawing.SystemColors.Control;
		this.Label80.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label80.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label80.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label149 = this.Label80;
		location = new System.Drawing.Point(162, 122);
		label149.Location = location;
		this.Label80.Name = "Label80";
		System.Windows.Forms.Label label150 = this.Label80;
		size = new System.Drawing.Size(61, 20);
		label150.Size = size;
		this.Label80.TabIndex = 68;
		this.Label80.Text = "OFF";
		this.Label80.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label79.BackColor = System.Drawing.SystemColors.Control;
		this.Label79.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label79.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label79.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label151 = this.Label79;
		location = new System.Drawing.Point(162, 94);
		label151.Location = location;
		this.Label79.Name = "Label79";
		System.Windows.Forms.Label label152 = this.Label79;
		size = new System.Drawing.Size(61, 20);
		label152.Size = size;
		this.Label79.TabIndex = 67;
		this.Label79.Text = "OFF";
		this.Label79.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label78.BackColor = System.Drawing.SystemColors.Control;
		this.Label78.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label78.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label78.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label153 = this.Label78;
		location = new System.Drawing.Point(162, 66);
		label153.Location = location;
		this.Label78.Name = "Label78";
		System.Windows.Forms.Label label154 = this.Label78;
		size = new System.Drawing.Size(61, 20);
		label154.Size = size;
		this.Label78.TabIndex = 66;
		this.Label78.Text = "OFF";
		this.Label78.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label77.BackColor = System.Drawing.SystemColors.Control;
		this.Label77.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label77.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label77.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label155 = this.Label77;
		location = new System.Drawing.Point(162, 38);
		label155.Location = location;
		this.Label77.Name = "Label77";
		System.Windows.Forms.Label label156 = this.Label77;
		size = new System.Drawing.Size(61, 20);
		label156.Size = size;
		this.Label77.TabIndex = 65;
		this.Label77.Text = "OFF";
		this.Label77.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label76.BackColor = System.Drawing.SystemColors.Control;
		this.Label76.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Label76.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label76.ForeColor = System.Drawing.Color.Navy;
		System.Windows.Forms.Label label157 = this.Label76;
		location = new System.Drawing.Point(162, 262);
		label157.Location = location;
		this.Label76.Name = "Label76";
		System.Windows.Forms.Label label158 = this.Label76;
		size = new System.Drawing.Size(61, 20);
		label158.Size = size;
		this.Label76.TabIndex = 64;
		this.Label76.Text = "OFF";
		this.Label76.TextAlign = System.Drawing.ContentAlignment.BottomCenter;
		this.Label72.AutoSize = true;
		this.Label72.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label72.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label159 = this.Label72;
		location = new System.Drawing.Point(6, 292);
		label159.Location = location;
		this.Label72.Name = "Label72";
		System.Windows.Forms.Label label160 = this.Label72;
		size = new System.Drawing.Size(135, 16);
		label160.Size = size;
		this.Label72.TabIndex = 63;
		this.Label72.Text = "Soft Borad Over Heat";
		this.Label71.AutoSize = true;
		this.Label71.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label71.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label161 = this.Label71;
		location = new System.Drawing.Point(6, 264);
		label161.Location = location;
		this.Label71.Name = "Label71";
		System.Windows.Forms.Label label162 = this.Label71;
		size = new System.Drawing.Size(102, 16);
		label162.Size = size;
		this.Label71.TabIndex = 61;
		this.Label71.Text = "Motor Controller";
		this.Label70.AutoSize = true;
		this.Label70.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label70.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label163 = this.Label70;
		location = new System.Drawing.Point(6, 236);
		label163.Location = location;
		this.Label70.Name = "Label70";
		System.Windows.Forms.Label label164 = this.Label70;
		size = new System.Drawing.Size(91, 16);
		label164.Size = size;
		this.Label70.TabIndex = 60;
		this.Label70.Text = "Motor GateKill";
		this.Label69.AutoSize = true;
		this.Label69.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label69.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label165 = this.Label69;
		location = new System.Drawing.Point(6, 208);
		label165.Location = location;
		this.Label69.Name = "Label69";
		System.Windows.Forms.Label label166 = this.Label69;
		size = new System.Drawing.Size(82, 16);
		label166.Size = size;
		this.Label69.TabIndex = 59;
		this.Label69.Text = "Over Current";
		this.Label68.AutoSize = true;
		this.Label68.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label68.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label167 = this.Label68;
		location = new System.Drawing.Point(6, 180);
		label167.Location = location;
		this.Label68.Name = "Label68";
		System.Windows.Forms.Label label168 = this.Label68;
		size = new System.Drawing.Size(87, 16);
		label168.Size = size;
		this.Label68.TabIndex = 58;
		this.Label68.Text = "Over Voltage";
		this.Label66.AutoSize = true;
		this.Label66.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label66.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label169 = this.Label66;
		location = new System.Drawing.Point(6, 152);
		label169.Location = location;
		this.Label66.Name = "Label66";
		System.Windows.Forms.Label label170 = this.Label66;
		size = new System.Drawing.Size(95, 16);
		label170.Size = size;
		this.Label66.TabIndex = 57;
		this.Label66.Text = "Under Voltage";
		this.Label47.AutoSize = true;
		this.Label47.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label47.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label171 = this.Label47;
		location = new System.Drawing.Point(6, 124);
		label171.Location = location;
		this.Label47.Name = "Label47";
		System.Windows.Forms.Label label172 = this.Label47;
		size = new System.Drawing.Size(74, 16);
		label172.Size = size;
		this.Label47.TabIndex = 56;
		this.Label47.Text = "Hall Invalid";
		this.Label34.AutoSize = true;
		this.Label34.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label34.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label173 = this.Label34;
		location = new System.Drawing.Point(6, 96);
		label173.Location = location;
		this.Label34.Name = "Label34";
		System.Windows.Forms.Label label174 = this.Label34;
		size = new System.Drawing.Size(89, 16);
		label174.Size = size;
		this.Label34.TabIndex = 55;
		this.Label34.Text = "Hall Time Out";
		this.Label33.AutoSize = true;
		this.Label33.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label33.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label175 = this.Label33;
		location = new System.Drawing.Point(6, 68);
		label175.Location = location;
		this.Label33.Name = "Label33";
		System.Windows.Forms.Label label176 = this.Label33;
		size = new System.Drawing.Size(106, 16);
		label176.Size = size;
		this.Label33.TabIndex = 54;
		this.Label33.Text = "Motor Over Heat";
		this.Label32.AutoSize = true;
		this.Label32.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label32.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label177 = this.Label32;
		location = new System.Drawing.Point(6, 40);
		label177.Location = location;
		this.Label32.Name = "Label32";
		System.Windows.Forms.Label label178 = this.Label32;
		size = new System.Drawing.Size(109, 16);
		label178.Size = size;
		this.Label32.TabIndex = 45;
		this.Label32.Text = "Board Over Heat";
		this.Label65.AutoSize = true;
		this.Label65.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label65.ForeColor = System.Drawing.Color.MidnightBlue;
		System.Windows.Forms.Label label179 = this.Label65;
		location = new System.Drawing.Point(6, 12);
		label179.Location = location;
		this.Label65.Name = "Label65";
		System.Windows.Forms.Label label180 = this.Label65;
		size = new System.Drawing.Size(73, 16);
		label180.Size = size;
		this.Label65.TabIndex = 22;
		this.Label65.Text = "Error Code";
		this.Panel1.BackColor = System.Drawing.Color.Black;
		this.Panel1.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Panel1.Controls.Add(this.Pn_WriteParam);
		this.Panel1.Controls.Add(this.Label88);
		this.Panel1.Controls.Add(this.ProgressBar2);
		this.Panel1.Controls.Add(this.Label87);
		this.Panel1.Controls.Add(this.ProgressBar1);
		this.Panel1.Controls.Add(this.Panel2);
		this.Panel1.Controls.Add(this.Button16);
		this.Panel1.Controls.Add(this.Button15);
		this.Panel1.Controls.Add(this.Label67);
		this.Panel1.Controls.Add(this.Lb_PhaseCurrent);
		this.Panel1.Controls.Add(this.GroupBox3);
		this.Panel1.Controls.Add(this.GroupBox1);
		this.Panel1.Controls.Add(this.Label37);
		this.Panel1.Controls.Add(this.Label36);
		this.Panel1.Controls.Add(this.Label35);
		this.Panel1.Controls.Add(this.Lb_DCBusCurrent);
		this.Panel1.Controls.Add(this.Lb_DCBusVolt);
		this.Panel1.Controls.Add(this.Lb_MotorSpeed);
		this.Panel1.Controls.Add(this.Label5);
		this.Panel1.Controls.Add(this.TabControl2);
		this.Panel1.Controls.Add(this.ComboBox3);
		System.Windows.Forms.Panel panel = this.Panel1;
		location = new System.Drawing.Point(12, 16);
		panel.Location = location;
		this.Panel1.Name = "Panel1";
		System.Windows.Forms.Panel panel2 = this.Panel1;
		size = new System.Drawing.Size(981, 524);
		panel2.Size = size;
		this.Panel1.TabIndex = 43;
		this.Label88.AutoSize = true;
		this.Label88.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label88.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label181 = this.Label88;
		location = new System.Drawing.Point(33, 242);
		label181.Location = location;
		this.Label88.Name = "Label88";
		System.Windows.Forms.Label label182 = this.Label88;
		size = new System.Drawing.Size(117, 16);
		label182.Size = size;
		this.Label88.TabIndex = 70;
		this.Label88.Text = "Motor Power (0 W)";
		this.ProgressBar2.AccessibleRole = System.Windows.Forms.AccessibleRole.ScrollBar;
		System.Windows.Forms.ProgressBar progressBar = this.ProgressBar2;
		location = new System.Drawing.Point(35, 263);
		progressBar.Location = location;
		this.ProgressBar2.Name = "ProgressBar2";
		System.Windows.Forms.ProgressBar progressBar2 = this.ProgressBar2;
		size = new System.Drawing.Size(300, 25);
		progressBar2.Size = size;
		this.ProgressBar2.Step = 1;
		this.ProgressBar2.Style = System.Windows.Forms.ProgressBarStyle.Continuous;
		this.ProgressBar2.TabIndex = 100;
		this.ProgressBar2.Value = 5;
		this.Label87.AutoSize = true;
		this.Label87.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label87.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label183 = this.Label87;
		location = new System.Drawing.Point(33, 302);
		label183.Location = location;
		this.Label87.Name = "Label87";
		System.Windows.Forms.Label label184 = this.Label87;
		size = new System.Drawing.Size(89, 16);
		label184.Size = size;
		this.Label87.TabIndex = 68;
		this.Label87.Text = "Motor Torque";
		System.Windows.Forms.ProgressBar progressBar3 = this.ProgressBar1;
		location = new System.Drawing.Point(35, 323);
		progressBar3.Location = location;
		this.ProgressBar1.Name = "ProgressBar1";
		System.Windows.Forms.ProgressBar progressBar4 = this.ProgressBar1;
		size = new System.Drawing.Size(300, 25);
		progressBar4.Size = size;
		this.ProgressBar1.Step = 1;
		this.ProgressBar1.Style = System.Windows.Forms.ProgressBarStyle.Continuous;
		this.ProgressBar1.TabIndex = 100;
		this.ProgressBar1.Value = 5;
		this.Panel2.BackColor = System.Drawing.Color.Black;
		this.Panel2.Controls.Add(this.PictureBox1);
		System.Windows.Forms.Panel panel3 = this.Panel2;
		location = new System.Drawing.Point(419, 13);
		panel3.Location = location;
		this.Panel2.Name = "Panel2";
		System.Windows.Forms.Panel panel4 = this.Panel2;
		size = new System.Drawing.Size(260, 60);
		panel4.Size = size;
		this.Panel2.TabIndex = 66;
		this.PictureBox1.BackColor = System.Drawing.Color.Black;
		this.PictureBox1.Image = (System.Drawing.Image)resources.GetObject("PictureBox1.Image");
		this.PictureBox1.InitialImage = null;
		System.Windows.Forms.PictureBox pictureBox = this.PictureBox1;
		location = new System.Drawing.Point(9, 5);
		pictureBox.Location = location;
		this.PictureBox1.Name = "PictureBox1";
		System.Windows.Forms.PictureBox pictureBox2 = this.PictureBox1;
		size = new System.Drawing.Size(240, 50);
		pictureBox2.Size = size;
		this.PictureBox1.SizeMode = System.Windows.Forms.PictureBoxSizeMode.Zoom;
		this.PictureBox1.TabIndex = 65;
		this.PictureBox1.TabStop = false;
		this.Button16.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Button16.ForeColor = System.Drawing.Color.FromArgb(0, 0, 64);
		System.Windows.Forms.Button button = this.Button16;
		location = new System.Drawing.Point(392, 326);
		button.Location = location;
		this.Button16.Name = "Button16";
		System.Windows.Forms.Button button2 = this.Button16;
		size = new System.Drawing.Size(100, 30);
		button2.Size = size;
		this.Button16.TabIndex = 64;
		this.Button16.Text = "LOW BRAKE";
		this.Button16.UseVisualStyleBackColor = true;
		this.Button15.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Button15.ForeColor = System.Drawing.Color.FromArgb(0, 0, 64);
		System.Windows.Forms.Button button3 = this.Button15;
		location = new System.Drawing.Point(392, 281);
		button3.Location = location;
		this.Button15.Name = "Button15";
		System.Windows.Forms.Button button4 = this.Button15;
		size = new System.Drawing.Size(100, 30);
		button4.Size = size;
		this.Button15.TabIndex = 63;
		this.Button15.Text = "HIGH BRAKE";
		this.Button15.UseVisualStyleBackColor = true;
		this.Label67.AutoSize = true;
		this.Label67.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label67.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label185 = this.Label67;
		location = new System.Drawing.Point(381, 202);
		label185.Location = location;
		this.Label67.Name = "Label67";
		System.Windows.Forms.Label label186 = this.Label67;
		size = new System.Drawing.Size(112, 16);
		label186.Size = size;
		this.Label67.TabIndex = 56;
		this.Label67.Text = "Phase Current (A)";
		this.Lb_PhaseCurrent.BackColor = System.Drawing.Color.FromArgb(224, 224, 224);
		this.Lb_PhaseCurrent.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Lb_PhaseCurrent.Font = new System.Drawing.Font("Microsoft Sans Serif", 24f, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, 0);
		this.Lb_PhaseCurrent.ForeColor = System.Drawing.Color.Maroon;
		System.Windows.Forms.Label lb_PhaseCurrent = this.Lb_PhaseCurrent;
		location = new System.Drawing.Point(371, 225);
		lb_PhaseCurrent.Location = location;
		this.Lb_PhaseCurrent.Name = "Lb_PhaseCurrent";
		System.Windows.Forms.Label lb_PhaseCurrent2 = this.Lb_PhaseCurrent;
		size = new System.Drawing.Size(120, 40);
		lb_PhaseCurrent2.Size = size;
		this.Lb_PhaseCurrent.TabIndex = 54;
		this.Lb_PhaseCurrent.Text = "0.0";
		this.Lb_PhaseCurrent.TextAlign = System.Drawing.ContentAlignment.MiddleRight;
		this.GroupBox3.Controls.Add(this.Button5);
		this.GroupBox3.Controls.Add(this.Label50);
		this.GroupBox3.Controls.Add(this.Button14);
		this.GroupBox3.Controls.Add(this.Button13);
		this.GroupBox3.Controls.Add(this.Button12);
		this.GroupBox3.Controls.Add(this.Button11);
		this.GroupBox3.Controls.Add(this.Lb_PCThrottle);
		this.GroupBox3.Controls.Add(this.Label48);
		this.GroupBox3.Controls.Add(this.PB_ThrottleVoltage);
		this.GroupBox3.Controls.Add(this.Lb_ThrottleVoltage);
		this.GroupBox3.ForeColor = System.Drawing.Color.White;
		System.Windows.Forms.GroupBox groupBox3 = this.GroupBox3;
		location = new System.Drawing.Point(33, 367);
		groupBox3.Location = location;
		this.GroupBox3.Name = "GroupBox3";
		System.Windows.Forms.GroupBox groupBox4 = this.GroupBox3;
		size = new System.Drawing.Size(472, 135);
		groupBox4.Size = size;
		this.GroupBox3.TabIndex = 52;
		this.GroupBox3.TabStop = false;
		this.GroupBox3.Text = "Throttle / Gears Status";
		this.Button5.BackColor = System.Drawing.Color.FromArgb(0, 192, 0);
		this.Button5.ForeColor = System.Drawing.Color.FromArgb(0, 0, 64);
		System.Windows.Forms.Button button5 = this.Button5;
		location = new System.Drawing.Point(18, 36);
		button5.Location = location;
		this.Button5.Name = "Button5";
		System.Windows.Forms.Button button6 = this.Button5;
		size = new System.Drawing.Size(60, 25);
		button6.Size = size;
		this.Button5.TabIndex = 101;
		this.Button5.Text = "AYTO";
		this.Button5.UseVisualStyleBackColor = false;
		this.Label50.AutoSize = true;
		this.Label50.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label50.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label187 = this.Label50;
		location = new System.Drawing.Point(375, 36);
		label187.Location = location;
		this.Label50.Name = "Label50";
		System.Windows.Forms.Label label188 = this.Label50;
		size = new System.Drawing.Size(85, 16);
		label188.Size = size;
		this.Label50.TabIndex = 56;
		this.Label50.Text = "Gears Status";
		this.Button14.ForeColor = System.Drawing.Color.FromArgb(0, 0, 64);
		System.Windows.Forms.Button button7 = this.Button14;
		location = new System.Drawing.Point(287, 36);
		button7.Location = location;
		this.Button14.Name = "Button14";
		System.Windows.Forms.Button button8 = this.Button14;
		size = new System.Drawing.Size(85, 25);
		button8.Size = size;
		this.Button14.TabIndex = 65;
		this.Button14.Text = "SPORT";
		this.Button14.UseVisualStyleBackColor = true;
		this.Button13.ForeColor = System.Drawing.Color.FromArgb(0, 0, 64);
		System.Windows.Forms.Button button9 = this.Button13;
		location = new System.Drawing.Point(218, 36);
		button9.Location = location;
		this.Button13.Name = "Button13";
		System.Windows.Forms.Button button10 = this.Button13;
		size = new System.Drawing.Size(65, 25);
		button10.Size = size;
		this.Button13.TabIndex = 64;
		this.Button13.Text = "HIGH (3)";
		this.Button13.UseVisualStyleBackColor = true;
		this.Button12.ForeColor = System.Drawing.Color.FromArgb(0, 0, 64);
		System.Windows.Forms.Button button11 = this.Button12;
		location = new System.Drawing.Point(150, 36);
		button11.Location = location;
		this.Button12.Name = "Button12";
		System.Windows.Forms.Button button12 = this.Button12;
		size = new System.Drawing.Size(65, 25);
		button12.Size = size;
		this.Button12.TabIndex = 63;
		this.Button12.Text = "MED (2)";
		this.Button12.UseVisualStyleBackColor = true;
		this.Button11.ForeColor = System.Drawing.Color.FromArgb(0, 0, 64);
		System.Windows.Forms.Button button13 = this.Button11;
		location = new System.Drawing.Point(81, 36);
		button13.Location = location;
		this.Button11.Name = "Button11";
		System.Windows.Forms.Button button14 = this.Button11;
		size = new System.Drawing.Size(65, 25);
		button14.Size = size;
		this.Button11.TabIndex = 62;
		this.Button11.Text = "LOW (1)";
		this.Button11.UseVisualStyleBackColor = true;
		this.Lb_PCThrottle.AutoSize = true;
		this.Lb_PCThrottle.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Lb_PCThrottle.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label lb_PCThrottle = this.Lb_PCThrottle;
		location = new System.Drawing.Point(15, 82);
		lb_PCThrottle.Location = location;
		this.Lb_PCThrottle.Name = "Lb_PCThrottle";
		System.Windows.Forms.Label lb_PCThrottle2 = this.Lb_PCThrottle;
		size = new System.Drawing.Size(106, 16);
		lb_PCThrottle2.Size = size;
		this.Lb_PCThrottle.TabIndex = 56;
		this.Lb_PCThrottle.Text = "0 - 100% Throttle";
		this.Label48.AutoSize = true;
		this.Label48.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label48.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label189 = this.Label48;
		location = new System.Drawing.Point(340, 66);
		label189.Location = location;
		this.Label48.Name = "Label48";
		System.Windows.Forms.Label label190 = this.Label48;
		size = new System.Drawing.Size(123, 16);
		label190.Size = size;
		this.Label48.TabIndex = 55;
		this.Label48.Text = "Throttle Voltage (V)";
		System.Windows.Forms.ProgressBar pB_ThrottleVoltage = this.PB_ThrottleVoltage;
		location = new System.Drawing.Point(17, 101);
		pB_ThrottleVoltage.Location = location;
		this.PB_ThrottleVoltage.Name = "PB_ThrottleVoltage";
		System.Windows.Forms.ProgressBar pB_ThrottleVoltage2 = this.PB_ThrottleVoltage;
		size = new System.Drawing.Size(341, 17);
		pB_ThrottleVoltage2.Size = size;
		this.PB_ThrottleVoltage.Step = 1;
		this.PB_ThrottleVoltage.Style = System.Windows.Forms.ProgressBarStyle.Continuous;
		this.PB_ThrottleVoltage.TabIndex = 100;
		this.PB_ThrottleVoltage.Value = 25;
		this.Lb_ThrottleVoltage.BackColor = System.Drawing.Color.FromArgb(224, 224, 224);
		this.Lb_ThrottleVoltage.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Lb_ThrottleVoltage.Font = new System.Drawing.Font("Microsoft Sans Serif", 20.25f, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, 0);
		this.Lb_ThrottleVoltage.ForeColor = System.Drawing.Color.Maroon;
		System.Windows.Forms.Label lb_ThrottleVoltage = this.Lb_ThrottleVoltage;
		location = new System.Drawing.Point(369, 89);
		lb_ThrottleVoltage.Location = location;
		this.Lb_ThrottleVoltage.Name = "Lb_ThrottleVoltage";
		System.Windows.Forms.Label lb_ThrottleVoltage2 = this.Lb_ThrottleVoltage;
		size = new System.Drawing.Size(89, 29);
		lb_ThrottleVoltage2.Size = size;
		this.Lb_ThrottleVoltage.TabIndex = 53;
		this.Lb_ThrottleVoltage.Text = "0.0";
		this.Lb_ThrottleVoltage.TextAlign = System.Drawing.ContentAlignment.MiddleRight;
		this.GroupBox1.Controls.Add(this.Label46);
		this.GroupBox1.Controls.Add(this.Button10);
		this.GroupBox1.Controls.Add(this.Label45);
		this.GroupBox1.Controls.Add(this.Label44);
		this.GroupBox1.Controls.Add(this.Label43);
		this.GroupBox1.Controls.Add(this.Label42);
		this.GroupBox1.Controls.Add(this.Label41);
		this.GroupBox1.Controls.Add(this.Label40);
		this.GroupBox1.Controls.Add(this.Label39);
		this.GroupBox1.Controls.Add(this.Label38);
		this.GroupBox1.Controls.Add(this.Button9);
		this.GroupBox1.Controls.Add(this.Button8);
		this.GroupBox1.Controls.Add(this.Bt_OverCurrent);
		this.GroupBox1.Controls.Add(this.Button6);
		this.GroupBox1.Controls.Add(this.Bt_UnderVoltage);
		this.GroupBox1.Controls.Add(this.Button4);
		this.GroupBox1.Controls.Add(this.Button3);
		this.GroupBox1.Controls.Add(this.Button2);
		this.GroupBox1.Controls.Add(this.Button1);
		this.GroupBox1.Controls.Add(this.Label31);
		this.GroupBox1.ForeColor = System.Drawing.Color.White;
		System.Windows.Forms.GroupBox groupBox5 = this.GroupBox1;
		location = new System.Drawing.Point(511, 200);
		groupBox5.Location = location;
		this.GroupBox1.Name = "GroupBox1";
		System.Windows.Forms.GroupBox groupBox6 = this.GroupBox1;
		size = new System.Drawing.Size(159, 304);
		groupBox6.Size = size;
		this.GroupBox1.TabIndex = 51;
		this.GroupBox1.TabStop = false;
		this.GroupBox1.Text = "Fault Display";
		this.Label46.AutoSize = true;
		this.Label46.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label46.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label191 = this.Label46;
		location = new System.Drawing.Point(33, 276);
		label191.Location = location;
		this.Label46.Name = "Label46";
		System.Windows.Forms.Label label192 = this.Label46;
		size = new System.Drawing.Size(121, 16);
		label192.Size = size;
		this.Label46.TabIndex = 62;
		this.Label46.Text = "Soft Under Voltage";
		System.Windows.Forms.Button button15 = this.Button10;
		location = new System.Drawing.Point(12, 277);
		button15.Location = location;
		this.Button10.Name = "Button10";
		System.Windows.Forms.Button button16 = this.Button10;
		size = new System.Drawing.Size(15, 15);
		button16.Size = size;
		this.Button10.TabIndex = 61;
		this.Button10.UseVisualStyleBackColor = true;
		this.Label45.AutoSize = true;
		this.Label45.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label45.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label193 = this.Label45;
		location = new System.Drawing.Point(33, 248);
		label193.Location = location;
		this.Label45.Name = "Label45";
		System.Windows.Forms.Label label194 = this.Label45;
		size = new System.Drawing.Size(102, 16);
		label194.Size = size;
		this.Label45.TabIndex = 60;
		this.Label45.Text = "Motor Controller";
		this.Label44.AutoSize = true;
		this.Label44.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label44.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label195 = this.Label44;
		location = new System.Drawing.Point(33, 220);
		label195.Location = location;
		this.Label44.Name = "Label44";
		System.Windows.Forms.Label label196 = this.Label44;
		size = new System.Drawing.Size(91, 16);
		label196.Size = size;
		this.Label44.TabIndex = 59;
		this.Label44.Text = "Motor GateKill";
		this.Label43.AutoSize = true;
		this.Label43.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label43.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label197 = this.Label43;
		location = new System.Drawing.Point(33, 192);
		label197.Location = location;
		this.Label43.Name = "Label43";
		System.Windows.Forms.Label label198 = this.Label43;
		size = new System.Drawing.Size(82, 16);
		label198.Size = size;
		this.Label43.TabIndex = 58;
		this.Label43.Text = "Over Current";
		this.Label42.AutoSize = true;
		this.Label42.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label42.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label199 = this.Label42;
		location = new System.Drawing.Point(33, 164);
		label199.Location = location;
		this.Label42.Name = "Label42";
		System.Windows.Forms.Label label200 = this.Label42;
		size = new System.Drawing.Size(87, 16);
		label200.Size = size;
		this.Label42.TabIndex = 57;
		this.Label42.Text = "Over Voltage";
		this.Label41.AutoSize = true;
		this.Label41.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label41.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label201 = this.Label41;
		location = new System.Drawing.Point(33, 136);
		label201.Location = location;
		this.Label41.Name = "Label41";
		System.Windows.Forms.Label label202 = this.Label41;
		size = new System.Drawing.Size(95, 16);
		label202.Size = size;
		this.Label41.TabIndex = 56;
		this.Label41.Text = "Under Voltage";
		this.Label40.AutoSize = true;
		this.Label40.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label40.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label203 = this.Label40;
		location = new System.Drawing.Point(33, 108);
		label203.Location = location;
		this.Label40.Name = "Label40";
		System.Windows.Forms.Label label204 = this.Label40;
		size = new System.Drawing.Size(74, 16);
		label204.Size = size;
		this.Label40.TabIndex = 55;
		this.Label40.Text = "Hall Invalid";
		this.Label39.AutoSize = true;
		this.Label39.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label39.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label205 = this.Label39;
		location = new System.Drawing.Point(33, 80);
		label205.Location = location;
		this.Label39.Name = "Label39";
		System.Windows.Forms.Label label206 = this.Label39;
		size = new System.Drawing.Size(89, 16);
		label206.Size = size;
		this.Label39.TabIndex = 54;
		this.Label39.Text = "Hall Time Out";
		this.Label38.AutoSize = true;
		this.Label38.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label38.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label207 = this.Label38;
		location = new System.Drawing.Point(33, 52);
		label207.Location = location;
		this.Label38.Name = "Label38";
		System.Windows.Forms.Label label208 = this.Label38;
		size = new System.Drawing.Size(106, 16);
		label208.Size = size;
		this.Label38.TabIndex = 53;
		this.Label38.Text = "Motor Over Heat";
		System.Windows.Forms.Button button17 = this.Button9;
		location = new System.Drawing.Point(12, 249);
		button17.Location = location;
		this.Button9.Name = "Button9";
		System.Windows.Forms.Button button18 = this.Button9;
		size = new System.Drawing.Size(15, 15);
		button18.Size = size;
		this.Button9.TabIndex = 52;
		this.Button9.UseVisualStyleBackColor = true;
		System.Windows.Forms.Button button19 = this.Button8;
		location = new System.Drawing.Point(12, 221);
		button19.Location = location;
		this.Button8.Name = "Button8";
		System.Windows.Forms.Button button20 = this.Button8;
		size = new System.Drawing.Size(15, 15);
		button20.Size = size;
		this.Button8.TabIndex = 51;
		this.Button8.UseVisualStyleBackColor = true;
		System.Windows.Forms.Button bt_OverCurrent = this.Bt_OverCurrent;
		location = new System.Drawing.Point(12, 193);
		bt_OverCurrent.Location = location;
		this.Bt_OverCurrent.Name = "Bt_OverCurrent";
		System.Windows.Forms.Button bt_OverCurrent2 = this.Bt_OverCurrent;
		size = new System.Drawing.Size(15, 15);
		bt_OverCurrent2.Size = size;
		this.Bt_OverCurrent.TabIndex = 50;
		this.Bt_OverCurrent.UseVisualStyleBackColor = true;
		System.Windows.Forms.Button button21 = this.Button6;
		location = new System.Drawing.Point(12, 165);
		button21.Location = location;
		this.Button6.Name = "Button6";
		System.Windows.Forms.Button button22 = this.Button6;
		size = new System.Drawing.Size(15, 15);
		button22.Size = size;
		this.Button6.TabIndex = 49;
		this.Button6.UseVisualStyleBackColor = true;
		this.Bt_UnderVoltage.BackColor = System.Drawing.Color.WhiteSmoke;
		System.Windows.Forms.Button bt_UnderVoltage = this.Bt_UnderVoltage;
		location = new System.Drawing.Point(12, 137);
		bt_UnderVoltage.Location = location;
		this.Bt_UnderVoltage.Name = "Bt_UnderVoltage";
		System.Windows.Forms.Button bt_UnderVoltage2 = this.Bt_UnderVoltage;
		size = new System.Drawing.Size(15, 15);
		bt_UnderVoltage2.Size = size;
		this.Bt_UnderVoltage.TabIndex = 48;
		this.Bt_UnderVoltage.UseVisualStyleBackColor = false;
		System.Windows.Forms.Button button23 = this.Button4;
		location = new System.Drawing.Point(12, 109);
		button23.Location = location;
		this.Button4.Name = "Button4";
		System.Windows.Forms.Button button24 = this.Button4;
		size = new System.Drawing.Size(15, 15);
		button24.Size = size;
		this.Button4.TabIndex = 47;
		this.Button4.UseVisualStyleBackColor = true;
		System.Windows.Forms.Button button25 = this.Button3;
		location = new System.Drawing.Point(12, 81);
		button25.Location = location;
		this.Button3.Name = "Button3";
		System.Windows.Forms.Button button26 = this.Button3;
		size = new System.Drawing.Size(15, 15);
		button26.Size = size;
		this.Button3.TabIndex = 46;
		this.Button3.UseVisualStyleBackColor = true;
		System.Windows.Forms.Button button27 = this.Button2;
		location = new System.Drawing.Point(12, 53);
		button27.Location = location;
		this.Button2.Name = "Button2";
		System.Windows.Forms.Button button28 = this.Button2;
		size = new System.Drawing.Size(15, 15);
		button28.Size = size;
		this.Button2.TabIndex = 45;
		this.Button2.UseVisualStyleBackColor = true;
		System.Windows.Forms.Button button29 = this.Button1;
		location = new System.Drawing.Point(12, 25);
		button29.Location = location;
		this.Button1.Name = "Button1";
		System.Windows.Forms.Button button30 = this.Button1;
		size = new System.Drawing.Size(15, 15);
		button30.Size = size;
		this.Button1.TabIndex = 43;
		this.Button1.UseVisualStyleBackColor = true;
		this.Label31.AutoSize = true;
		this.Label31.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label31.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label209 = this.Label31;
		location = new System.Drawing.Point(33, 24);
		label209.Location = location;
		this.Label31.Name = "Label31";
		System.Windows.Forms.Label label210 = this.Label31;
		size = new System.Drawing.Size(109, 16);
		label210.Size = size;
		this.Label31.TabIndex = 44;
		this.Label31.Text = "Board Over Heat";
		this.Label37.AutoSize = true;
		this.Label37.Font = new System.Drawing.Font("Microsoft Sans Serif", 11.25f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label37.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label211 = this.Label37;
		location = new System.Drawing.Point(534, 88);
		label211.Location = location;
		this.Label37.Name = "Label37";
		System.Windows.Forms.Label label212 = this.Label37;
		size = new System.Drawing.Size(136, 18);
		label212.Size = size;
		this.Label37.TabIndex = 50;
		this.Label37.Text = "DC Bus Current (A)";
		this.Label36.AutoSize = true;
		this.Label36.Font = new System.Drawing.Font("Microsoft Sans Serif", 11.25f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label36.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label213 = this.Label36;
		location = new System.Drawing.Point(317, 88);
		label213.Location = location;
		this.Label36.Name = "Label36";
		System.Windows.Forms.Label label214 = this.Label36;
		size = new System.Drawing.Size(136, 18);
		label214.Size = size;
		this.Label36.TabIndex = 49;
		this.Label36.Text = "DC Bus Voltage (V)";
		this.Label35.AutoSize = true;
		this.Label35.Font = new System.Drawing.Font("Microsoft Sans Serif", 11.25f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label35.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label215 = this.Label35;
		location = new System.Drawing.Point(82, 88);
		label215.Location = location;
		this.Label35.Name = "Label35";
		System.Windows.Forms.Label label216 = this.Label35;
		size = new System.Drawing.Size(142, 18);
		label216.Size = size;
		this.Label35.TabIndex = 48;
		this.Label35.Text = "Motor Speed (RPM)";
		this.Lb_DCBusCurrent.BackColor = System.Drawing.Color.FromArgb(224, 224, 224);
		this.Lb_DCBusCurrent.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Lb_DCBusCurrent.Font = new System.Drawing.Font("Microsoft Sans Serif", 48f, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, 0);
		this.Lb_DCBusCurrent.ForeColor = System.Drawing.Color.Maroon;
		System.Windows.Forms.Label lb_DCBusCurrent = this.Lb_DCBusCurrent;
		location = new System.Drawing.Point(480, 113);
		lb_DCBusCurrent.Location = location;
		this.Lb_DCBusCurrent.Name = "Lb_DCBusCurrent";
		System.Windows.Forms.Label lb_DCBusCurrent2 = this.Lb_DCBusCurrent;
		size = new System.Drawing.Size(190, 70);
		lb_DCBusCurrent2.Size = size;
		this.Lb_DCBusCurrent.TabIndex = 47;
		this.Lb_DCBusCurrent.Text = "0.0";
		this.Lb_DCBusCurrent.TextAlign = System.Drawing.ContentAlignment.MiddleRight;
		this.Lb_DCBusVolt.BackColor = System.Drawing.Color.FromArgb(224, 224, 224);
		this.Lb_DCBusVolt.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Lb_DCBusVolt.Font = new System.Drawing.Font("Microsoft Sans Serif", 48f, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, 0);
		this.Lb_DCBusVolt.ForeColor = System.Drawing.Color.Maroon;
		System.Windows.Forms.Label lb_DCBusVolt = this.Lb_DCBusVolt;
		location = new System.Drawing.Point(257, 113);
		lb_DCBusVolt.Location = location;
		this.Lb_DCBusVolt.Name = "Lb_DCBusVolt";
		System.Windows.Forms.Label lb_DCBusVolt2 = this.Lb_DCBusVolt;
		size = new System.Drawing.Size(190, 70);
		lb_DCBusVolt2.Size = size;
		this.Lb_DCBusVolt.TabIndex = 46;
		this.Lb_DCBusVolt.Text = "0.0";
		this.Lb_DCBusVolt.TextAlign = System.Drawing.ContentAlignment.MiddleRight;
		this.Lb_MotorSpeed.BackColor = System.Drawing.Color.FromArgb(224, 224, 224);
		this.Lb_MotorSpeed.BorderStyle = System.Windows.Forms.BorderStyle.Fixed3D;
		this.Lb_MotorSpeed.Font = new System.Drawing.Font("Microsoft Sans Serif", 48f, System.Drawing.FontStyle.Bold, System.Drawing.GraphicsUnit.Point, 0);
		this.Lb_MotorSpeed.ForeColor = System.Drawing.Color.Maroon;
		System.Windows.Forms.Label lb_MotorSpeed = this.Lb_MotorSpeed;
		location = new System.Drawing.Point(34, 113);
		lb_MotorSpeed.Location = location;
		this.Lb_MotorSpeed.Name = "Lb_MotorSpeed";
		System.Windows.Forms.Label lb_MotorSpeed2 = this.Lb_MotorSpeed;
		size = new System.Drawing.Size(190, 70);
		lb_MotorSpeed2.Size = size;
		this.Lb_MotorSpeed.TabIndex = 45;
		this.Lb_MotorSpeed.Text = "0";
		this.Lb_MotorSpeed.TextAlign = System.Drawing.ContentAlignment.MiddleRight;
		this.Button17.BackColor = System.Drawing.Color.Silver;
		this.Button17.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		System.Windows.Forms.Button button31 = this.Button17;
		location = new System.Drawing.Point(21, 558);
		button31.Location = location;
		this.Button17.Name = "Button17";
		System.Windows.Forms.Button button32 = this.Button17;
		size = new System.Drawing.Size(125, 40);
		button32.Size = size;
		this.Button17.TabIndex = 44;
		this.Button17.Text = "IMPORT PARAM";
		this.Button17.UseVisualStyleBackColor = false;
		this.Button18.BackColor = System.Drawing.Color.Silver;
		this.Button18.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		System.Windows.Forms.Button button33 = this.Button18;
		location = new System.Drawing.Point(157, 558);
		button33.Location = location;
		this.Button18.Name = "Button18";
		System.Windows.Forms.Button button34 = this.Button18;
		size = new System.Drawing.Size(125, 40);
		button34.Size = size;
		this.Button18.TabIndex = 45;
		this.Button18.Text = "SAVE PARAM";
		this.Button18.UseVisualStyleBackColor = false;
		this.Button19.BackColor = System.Drawing.Color.Silver;
		this.Button19.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		System.Windows.Forms.Button button35 = this.Button19;
		location = new System.Drawing.Point(293, 558);
		button35.Location = location;
		this.Button19.Name = "Button19";
		System.Windows.Forms.Button button36 = this.Button19;
		size = new System.Drawing.Size(125, 40);
		button36.Size = size;
		this.Button19.TabIndex = 46;
		this.Button19.Text = "WRITE PARAM";
		this.Button19.UseVisualStyleBackColor = false;
		this.SerialPort1.PortName = "COM9";
		this.Timer1.Enabled = true;
		this.Timer2.Enabled = true;
		this.Timer2.Interval = 500;
		this.Pn_WriteParam.BackColor = System.Drawing.Color.Teal;
		this.Pn_WriteParam.Controls.Add(this.Label110);
		this.Pn_WriteParam.Controls.Add(this.Button20);
		this.Pn_WriteParam.Controls.Add(this.Button7);
		System.Windows.Forms.Panel pn_WriteParam = this.Pn_WriteParam;
		location = new System.Drawing.Point(295, 196);
		pn_WriteParam.Location = location;
		this.Pn_WriteParam.Name = "Pn_WriteParam";
		System.Windows.Forms.Panel pn_WriteParam2 = this.Pn_WriteParam;
		size = new System.Drawing.Size(340, 100);
		pn_WriteParam2.Size = size;
		this.Pn_WriteParam.TabIndex = 101;
		this.Pn_WriteParam.Visible = false;
		this.Button7.BackColor = System.Drawing.Color.Silver;
		System.Windows.Forms.Button button37 = this.Button7;
		location = new System.Drawing.Point(61, 60);
		button37.Location = location;
		this.Button7.Name = "Button7";
		System.Windows.Forms.Button button38 = this.Button7;
		size = new System.Drawing.Size(84, 23);
		button38.Size = size;
		this.Button7.TabIndex = 4;
		this.Button7.Text = "OK";
		this.Button7.UseVisualStyleBackColor = false;
		this.Button20.BackColor = System.Drawing.Color.Silver;
		System.Windows.Forms.Button button39 = this.Button20;
		location = new System.Drawing.Point(202, 60);
		button39.Location = location;
		this.Button20.Name = "Button20";
		System.Windows.Forms.Button button40 = this.Button20;
		size = new System.Drawing.Size(84, 23);
		button40.Size = size;
		this.Button20.TabIndex = 5;
		this.Button20.Text = "CANCEL";
		this.Button20.UseVisualStyleBackColor = false;
		this.Label110.AutoSize = true;
		this.Label110.Font = new System.Drawing.Font("Microsoft Sans Serif", 9.75f, System.Drawing.FontStyle.Regular, System.Drawing.GraphicsUnit.Point, 0);
		this.Label110.ForeColor = System.Drawing.Color.FromArgb(224, 224, 224);
		System.Windows.Forms.Label label217 = this.Label110;
		location = new System.Drawing.Point(117, 20);
		label217.Location = location;
		this.Label110.Name = "Label110";
		System.Windows.Forms.Label label218 = this.Label110;
		size = new System.Drawing.Size(105, 16);
		label218.Size = size;
		this.Label110.TabIndex = 71;
		this.Label110.Text = "Write Parameter";
		this.Label110.TextAlign = System.Drawing.ContentAlignment.MiddleLeft;
		System.Drawing.SizeF sizeF = new System.Drawing.SizeF(6f, 13f);
		this.AutoScaleDimensions = sizeF;
		this.AutoScaleMode = System.Windows.Forms.AutoScaleMode.Font;
		this.BackColor = System.Drawing.SystemColors.Control;
		size = new System.Drawing.Size(1005, 614);
		this.ClientSize = size;
		this.Controls.Add(this.Button19);
		this.Controls.Add(this.Button18);
		this.Controls.Add(this.Button17);
		this.Controls.Add(this.Panel1);
		this.Controls.Add(this.GroupBox2);
		this.MaximizeBox = false;
		this.Name = "API_EVt";
		this.Text = "API_EVt";
		this.GroupBox2.ResumeLayout(false);
		this.GroupBox2.PerformLayout();
		((System.ComponentModel.ISupportInitialize)this.NumericUpDown1).EndInit();
		this.TabControl2.ResumeLayout(false);
		this.PowerSupply.ResumeLayout(false);
		this.PowerSupply.PerformLayout();
		this.MotorParameter.ResumeLayout(false);
		this.MotorParameter.PerformLayout();
		this.MotorControl.ResumeLayout(false);
		this.MotorControl.PerformLayout();
		this.ThottleSetup.ResumeLayout(false);
		this.ThottleSetup.PerformLayout();
		this.OperateStatus.ResumeLayout(false);
		this.OperateStatus.PerformLayout();
		this.ErrorStatus.ResumeLayout(false);
		this.ErrorStatus.PerformLayout();
		this.Panel1.ResumeLayout(false);
		this.Panel1.PerformLayout();
		this.Panel2.ResumeLayout(false);
		((System.ComponentModel.ISupportInitialize)this.PictureBox1).EndInit();
		this.GroupBox3.ResumeLayout(false);
		this.GroupBox3.PerformLayout();
		this.GroupBox1.ResumeLayout(false);
		this.GroupBox1.PerformLayout();
		this.Pn_WriteParam.ResumeLayout(false);
		this.Pn_WriteParam.PerformLayout();
		this.ResumeLayout(false);
	}

	private void Timer1_Tick(object sender, EventArgs e)
	{
		if (RxByteBF[0] != 90)
		{
			return;
		}
		MotorOnOff = RxByteBF[1];
		MotorError = RxByteBF[3];
		checked
		{
			Lb_DCBusVolt.Text = Conversions.ToString((double)(RxByteBF[4] * 256 + RxByteBF[5]) / 10.0);
			TB_DCBusVoltage.Text = Lb_DCBusVolt.Text;
			Lb_MotorSpeed.Text = Conversions.ToString(RxByteBF[6] * 256 + RxByteBF[7]);
			TB_MotorSpeed.Text = Lb_MotorSpeed.Text;
			Lb_DCBusCurrent.Text = Conversions.ToString((double)(RxByteBF[8] * 256 + RxByteBF[9]) / 10.0);
			TB_DCBusCurrent.Text = Lb_DCBusCurrent.Text;
			Lb_PhaseCurrent.Text = Conversions.ToString((double)(RxByteBF[10] * 256 + RxByteBF[11]) / 10.0);
			TB_PhaseCurrent.Text = Lb_PhaseCurrent.Text;
			Lb_ThrottleVoltage.Text = Conversions.ToString((double)(RxByteBF[12] * 256 + RxByteBF[13]) / 100.0);
			TB_ThrottleVoltage.Text = Lb_ThrottleVoltage.Text;
			if ((Operators.CompareString(Lb_ThrottleVoltage.Text, TB_ThrottleMaxVoltage.Text, TextCompare: false) <= 0) & (Operators.CompareString(Lb_ThrottleVoltage.Text, TB_ThrottleMinVoltage.Text, TextCompare: false) >= 0))
			{
				PB_ThrottleVoltage.Value = (int)Math.Round((Conversions.ToDouble(Lb_ThrottleVoltage.Text) - Conversions.ToDouble(TB_ThrottleMinVoltage.Text)) * 100.0 / (Conversions.ToDouble(TB_ThrottleMaxVoltage.Text) - Conversions.ToDouble(TB_ThrottleMinVoltage.Text)));
			}
			else
			{
				if (Operators.CompareString(Lb_ThrottleVoltage.Text, TB_ThrottleMaxVoltage.Text, TextCompare: false) >= 0)
				{
					PB_ThrottleVoltage.Value = 100;
				}
				if (Operators.CompareString(Lb_ThrottleVoltage.Text, TB_ThrottleMinVoltage.Text, TextCompare: false) <= 0)
				{
					PB_ThrottleVoltage.Value = 0;
				}
			}
			Lb_PCThrottle.Text = Conversion.Str(PB_ThrottleVoltage.Value) + "% Throttle";
			TB_MCUTemp.Text = Conversions.ToString((double)(RxByteBF[14] * 256 + RxByteBF[15]) / 10.0);
			TB_MosfetTemp.Text = Conversions.ToString((double)(RxByteBF[16] * 256 + RxByteBF[17]) / 10.0);
			RxByteBF[0] = 0;
		}
	}

	private void SerialPort1_DataReceived(object sender, SerialDataReceivedEventArgs e)
	{
		int bytesToRead = SerialPort1.BytesToRead;
		if (bytesToRead == 0)
		{
			return;
		}
		checked
		{
			if (bytesToRead > 23)
			{
				SerialPort1.DiscardInBuffer();
			}
			else
			{
				if (bytesToRead != 23)
				{
					return;
				}
				int num = 0;
				int num2 = bytesToRead;
				int num3 = 1;
				while (true)
				{
					int num4 = num3;
					int num5 = num2;
					if (num4 > num5)
					{
						break;
					}
					RxByteBF[num] = (byte)SerialPort1.ReadByte();
					num++;
					num3++;
				}
				SerialPort1.DiscardInBuffer();
				TimeLink = 10;
			}
		}
	}

	private void Connect_Click(object sender, EventArgs e)
	{
		if (!SerialPort1.IsOpen)
		{
			SerialPort1.PortName = CB_SerialPort.Text;
			SerialPort1.Open();
			SerialPort1.DiscardInBuffer();
			Connect.Text = "Connect";
			Connect.BackColor = Color.LimeGreen;
		}
		else
		{
			SerialPort1.DiscardInBuffer();
			SerialPort1.Close();
			Connect.Text = "DisConnect";
			Connect.BackColor = Color.Silver;
		}
	}

	private void Timer2_Tick(object sender, EventArgs e)
	{
		if ((MotorError & 8) != 0)
		{
			Bt_UnderVoltage.BackColor = Color.Red;
		}
		else
		{
			Bt_UnderVoltage.BackColor = Color.WhiteSmoke;
		}
		if ((MotorError & 1) != 0)
		{
			Bt_OverCurrent.BackColor = Color.Red;
		}
		else
		{
			Bt_OverCurrent.BackColor = Color.WhiteSmoke;
		}
	}

	private void Button19_Click(object sender, EventArgs e)
	{
		Pn_WriteParam.Visible = true;
	}

	private void Button7_Click(object sender, EventArgs e)
	{
		TxCommanWrite[0] = 106;
		TxCommanWrite[8] = 102;
		TxCommanWrite[9] = 170;
		TxCommanWrite[1] = Conversions.ToByte(TB_StartTorqe.Text);
		TxCommanWrite[2] = Conversions.ToByte(TB_DCBusCurrentMax.Text);
		TxCommanWrite[3] = checked((byte)Math.Round(Conversions.ToDouble(TB_ThrottleStartVoltage.Text) * 10.0));
		TxCommanWrite[4] = Conversions.ToByte(TB_PCMinTorque.Text);
		TxCommanWrite[5] = Conversions.ToByte(TB_PCMaxTorque.Text);
		if (scanTime == 0 && SerialPort1.IsOpen)
		{
			SerialPort1.Write(TxCommanWrite, 0, 10);
		}
		Pn_WriteParam.Visible = false;
	}

	private void Button20_Click(object sender, EventArgs e)
	{
		Pn_WriteParam.Visible = false;
	}

	private void Button18_Click(object sender, EventArgs e)
	{
	}
}
