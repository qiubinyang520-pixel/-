import { useState, useMemo } from 'react';
import { 
  Popover, Button, Space, Input, Switch, Badge, message, Select 
} from 'antd';
import { 
  FilterOutlined, SearchOutlined, SortAscendingOutlined, 
  SortDescendingOutlined 
} from '@ant-design/icons';

interface FinalStatusFilterProps {
  selected: string[];
  onChange: (values: string[]) => void;
}

export default function FinalStatusFilter({ selected, onChange }: FinalStatusFilterProps) {
  const [visible, setVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<'value' | 'condition'>('value');
  const [searchText, setSearchText] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [tempSelected, setTempSelected] = useState<string[]>([...selected]);
  const [visibleOnlyMe, setVisibleOnlyMe] = useState(true);

  const allOptions = [
    "(空白)",
    "报损",
    "待供应商核实退回",
    "扣除保证金",
    "完结-促活",
    "完结-已撤机",
    "一物抵一物",
    "申请延期"
  ];

  const filteredOptions = useMemo(() => {
    let result = [...allOptions];
    if (searchText.trim()) {
      const keywords = searchText.trim().toLowerCase().split(/\s+/);
      result = result.filter(opt => 
        keywords.every(kw => opt.toLowerCase().includes(kw))
      );
    }
    
    result.sort((a, b) => {
      return sortOrder === 'asc' 
        ? a.localeCompare(b, 'zh-CN') 
        : b.localeCompare(a, 'zh-CN');
    });
    
    return result;
  }, [searchText, sortOrder]);

  const handleToggleOption = (val: string) => {
    if (tempSelected.includes(val)) {
      setTempSelected(tempSelected.filter(item => item !== val));
    } else {
      setTempSelected([...tempSelected, val]);
    }
  };

  const handleSelectAll = () => {
    if (tempSelected.length === allOptions.length) {
      setTempSelected([]);
    } else {
      setTempSelected([...allOptions]);
    }
  };

  const handleConfirm = () => {
    onChange(tempSelected);
    setVisible(false);
    message.success('筛选已生效');
  };

  const handleClear = () => {
    setTempSelected([]);
  };

  const handleCancel = () => {
    setTempSelected([...selected]);
    setVisible(false);
  };

  const popoverContent = (
    <div className="w-[320px] p-2 bg-[#182238] text-white">
      <div className="flex border-b border-[#293854] mb-2.5">
        <div 
          className={`flex-1 text-center py-1.5 cursor-pointer text-xs ${activeTab === 'value' ? 'text-[#1890ff] border-b-2 border-[#1890ff] font-bold' : 'text-[#7a8c9e]'}`}
          onClick={() => setActiveTab('value')}
        >
          按值筛选
        </div>
        <div 
          className={`flex-1 text-center py-1.5 cursor-pointer text-xs ${activeTab === 'condition' ? 'text-[#1890ff] border-b-2 border-[#1890ff] font-bold' : 'text-[#7a8c9e]'}`}
          onClick={() => setActiveTab('condition')}
        >
          按条件筛选
        </div>
      </div>

      {activeTab === 'value' ? (
        <div>
          <Space.Compact className="w-full mb-2">
            <Input 
              prefix={<SearchOutlined className="text-[#5c6c84]" />}
              placeholder="空格分隔多关键词" 
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              size="small"
              className="bg-[#121926] text-white border-[#293854]"
            />
            <Button 
              icon={sortOrder === 'asc' ? <SortAscendingOutlined /> : <SortDescendingOutlined />} 
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              size="small"
              className="bg-[#121926] text-white border-[#293854]"
            />
          </Space.Compact>

          <div className="flex justify-between px-2 pb-1">
            <a className="text-[11px] text-[#1890ff] cursor-pointer" onClick={handleSelectAll}>
              {tempSelected.length === allOptions.length ? '取消全选' : '全选'}
            </a>
          </div>

          <div className="max-h-[180px] overflow-y-auto my-2.5">
            {filteredOptions.length === 0 ? (
              <div className="py-5 text-center text-[#5c6c84] text-xs">
                未匹配到状态
              </div>
            ) : (
              filteredOptions.map((opt, idx) => (
                <div 
                  key={idx} 
                  className="px-2 py-1 flex items-center justify-between cursor-pointer hover:bg-[#243552]"
                  onClick={() => handleToggleOption(opt)}
                >
                  <span className={`text-xs ${tempSelected.includes(opt) ? 'text-[#00f2fe]' : 'text-white/80'}`}>
                    {opt}
                  </span>
                  {tempSelected.includes(opt) && <Badge status="processing" />}
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="py-2.5 text-xs">
          <div className="mb-1.5 text-[#7a8c9e]">筛选规则配置：</div>
          <Select 
            defaultValue="contain" 
            className="w-full mb-2.5"
            size="small"
            options={[
              { value: 'contain', label: '文本包含' },
              { value: 'equal', label: '精确等于' },
              { value: 'start', label: '以此开头' }
            ]}
          />
          <Input 
            placeholder="请输入条件文本" 
            size="small" 
            className="bg-[#121926] text-white border-[#293854]"
          />
        </div>
      )}

      <div className="flex justify-between items-center mt-3 pt-2 border-t border-[#293854]">
        <Space>
          <Switch 
            size="small" 
            checked={visibleOnlyMe} 
            onChange={(checked) => setVisibleOnlyMe(checked)} 
          />
          <span className="text-[11px] text-[#7a8c9e]">
            结果仅我可见
          </span>
        </Space>
        
        <Space size="small">
          <Button size="small" onClick={handleClear} className="text-[11px]">清除</Button>
          <Button size="small" type="primary" onClick={handleConfirm} className="text-[11px]">确认</Button>
          <Button size="small" onClick={handleCancel} className="text-[11px]">取消</Button>
        </Space>
      </div>
    </div>
  );

  return (
    <Popover
      content={popoverContent}
      title={<span className="text-white text-[13px]">筛选: 最终状态</span>}
      trigger="click"
      open={visible}
      onOpenChange={setVisible}
      placement="bottomRight"
      overlayInnerStyle={{ backgroundColor: '#182238' }}
    >
      <Button 
        type={selected.length > 0 ? "primary" : "default"}
        icon={<FilterOutlined />}
        className={`border-[#1f2d4d] text-white ${selected.length > 0 ? '' : 'bg-[#101625]'}`}
      >
        最终状态筛选 {selected.length > 0 ? `(${selected.length})` : ''}
      </Button>
    </Popover>
  );
}
