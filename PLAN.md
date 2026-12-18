# Papple implementation plan

Papple is a free set of UI components for React and React Native. Try an example, copy the code, and check the cost before adding it to your app.

## Delivery order

1. Publish this catalog and start the local documentation app with npm. Check theme persistence, keyboard search and a working example on narrow and wide screens.
2. Build reusable controls and a review workflow. Given a proposed change, a user opens the source, compares values and confirms or declines. Test a failure and retry with local data.
3. Fill in the web catalog in the groups below. Ship real examples that import public exports. Keep AI providers optional and isolate browser-only features.
4. Implement native controls and expose web previews. Record native and browser test coverage separately.
5. Measure production costs in a small consumer. Run type, behavior, browser and accessibility checks. Document limits and include screenshots and setup instructions for contributors.

## Reading the checklist

One row is one public component. The 250 entries include 220 web components and 30 native controls. A check means an implementation and runnable example pass the catalog checks. Checkmarks do not certify device testing, accessibility compliance or suitability for production. Track release checks separately. Themes, variants and recipes do not add to the count.

## Foundations (50)

Respond to a click, keyboard or touch input. Keep focus visible and labels readable in both themes.

- [ ] Button
- [ ] IconButton
- [ ] ButtonGroup
- [ ] ToggleButton
- [ ] Link
- [ ] Badge
- [ ] Chip
- [ ] Avatar
- [ ] AvatarGroup
- [ ] Card
- [ ] Divider
- [ ] Spacer
- [ ] Stack
- [ ] Grid
- [ ] Container
- [ ] Panel
- [ ] Heading
- [ ] Text
- [ ] Kbd
- [ ] Code
- [ ] Quote
- [ ] Alert
- [ ] Banner
- [ ] EmptyState
- [ ] Skeleton
- [ ] Spinner
- [ ] Progress
- [ ] Meter
- [ ] Tooltip
- [ ] Popover
- [ ] Dialog
- [ ] Drawer
- [ ] Disclosure
- [ ] Accordion
- [ ] Checkbox
- [ ] Switch
- [ ] RadioGroup
- [ ] Slider
- [ ] TextField
- [ ] TextArea
- [ ] Select
- [ ] SearchField
- [ ] NumberField
- [ ] PasswordField
- [ ] FileInput
- [ ] ColorPicker
- [ ] DatePicker
- [ ] TimePicker
- [ ] RangeSlider
- [ ] Toast

## Data display (25)

Preserve record identity, formatting and empty states when input changes.

- [ ] Table
- [ ] ReviewTable
- [ ] MetricCard
- [ ] MetricGroup
- [ ] TrendChip
- [ ] NumberValue
- [ ] ListBox
- [ ] Timeline
- [ ] StatusList
- [ ] Calendar
- [ ] Heatmap
- [ ] ActivityFeed
- [ ] DescriptionList
- [ ] FileTree
- [ ] Kanban
- [ ] TagList
- [ ] DataList
- [ ] KeyValueTable
- [ ] Leaderboard
- [ ] ComparisonTable
- [ ] Checklist
- [ ] EventLog
- [ ] EmptyResults
- [ ] AvatarList
- [ ] DataSummary

## Charts (20)

Render supplied data, name the units and supply an accessible text alternative.

- [ ] LineChart
- [ ] AreaChart
- [ ] BarChart
- [ ] ColumnChart
- [ ] PieChart
- [ ] DonutChart
- [ ] RadarChart
- [ ] ScatterPlot
- [ ] Sparkline
- [ ] GaugeChart
- [ ] StackedBarChart
- [ ] GroupedBarChart
- [ ] BubbleChart
- [ ] WaterfallChart
- [ ] CandlestickChart
- [ ] LollipopChart
- [ ] SlopeChart
- [ ] FunnelChart
- [ ] Histogram
- [ ] BulletChart

## Navigation (15)

Keep the active destination visible and make each destination reachable by keyboard.

- [ ] Navbar
- [ ] Sidebar
- [ ] Breadcrumbs
- [ ] Pagination
- [ ] Tabs
- [ ] Stepper
- [ ] SegmentedControl
- [ ] CommandMenu
- [ ] ContextMenu
- [ ] Dropdown
- [ ] Toolbar
- [ ] TableOfContents
- [ ] BottomNav
- [ ] SkipLink
- [ ] SplitPane

## Forms (20)

Submit typed values and show errors next to the field that needs attention.

- [ ] Form
- [ ] Fieldset
- [ ] FormField
- [ ] RequiredMark
- [ ] FieldError
- [ ] HelpText
- [ ] CharacterCount
- [ ] EmailField
- [ ] PhoneField
- [ ] URLField
- [ ] CurrencyField
- [ ] OTPInput
- [ ] TagInput
- [ ] DropZone
- [ ] Rating
- [ ] Autocomplete
- [ ] MultiSelect
- [ ] DateRangePicker
- [ ] ConsentField
- [ ] SubmitButton

## AI & chat (35)

Keep messages and context under the host’s control. Allow the host to replace sample data.

- [ ] ContextPicker
- [ ] PromptComposer
- [ ] SourceMessage
- [ ] EvidenceLink
- [ ] Conversation
- [ ] ChatMessage
- [ ] ChatAvatar
- [ ] TypingIndicator
- [ ] StreamingText
- [ ] PromptSuggestions
- [ ] ModelPicker
- [ ] AttachmentList
- [ ] CitationList
- [ ] ChatActions
- [ ] MessageFeedback
- [ ] TokenMeter
- [ ] CostEstimate
- [ ] PromptTemplate
- [ ] SystemPrompt
- [ ] ConversationList
- [ ] ConversationSearch
- [ ] ChatWelcome
- [ ] FollowUpList
- [ ] ChatError
- [ ] StopGeneration
- [ ] RegenerateButton
- [ ] MessageTimestamp
- [ ] SourcePreview
- [ ] PromptHistory
- [ ] PromptVariables
- [ ] ModelComparison
- [ ] ContextBudget
- [ ] MentionPicker
- [ ] StreamStatus
- [ ] ConversationExport

## Agent workflows (25)

Render explicit steps and outcomes. Only the host can authorize or execute actions.

- [ ] RunTimeline
- [ ] ConflictResolver
- [ ] ChangePreview
- [ ] ApprovalCard
- [ ] ActionReceipt
- [ ] AgentStatus
- [ ] ToolCall
- [ ] AgentRoster
- [ ] TaskPlan
- [ ] PermissionRequest
- [ ] MemoryConsent
- [ ] HandoffCard
- [ ] RetryPanel
- [ ] RunProgress
- [ ] StepLog
- [ ] AgentBudget
- [ ] RiskNotice
- [ ] MissingInfoForm
- [ ] EvidenceCoverage
- [ ] ActionQueue
- [ ] RunSummary
- [ ] PlanEditor
- [ ] PrivacyPreview
- [ ] ToolResult
- [ ] RecoveryPanel

## Voice & audio (15)

Use local audio and transcripts. Ask before accessing input devices.

- [ ] AudioPlayer
- [ ] Waveform
- [ ] VolumeControl
- [ ] MuteButton
- [ ] PlaybackSpeed
- [ ] SeekBar
- [ ] AudioLevel
- [ ] Transcript
- [ ] TranscriptSearch
- [ ] TranscriptEditor
- [ ] ChapterList
- [ ] Timecode
- [ ] VoicePicker
- [ ] SpeakButton
- [ ] MicrophonePicker

## Developer tools (15)

Preserve exact input and handle untrusted strings without executing code.

- [ ] CodeBlock
- [ ] CopyButton
- [ ] JsonTree
- [ ] DiffViewer
- [ ] TerminalOutput
- [ ] FileTabs
- [ ] PackageCommand
- [ ] KeyboardShortcut
- [ ] ColorSwatch
- [ ] RequestHeaders
- [ ] StatusCode
- [ ] LogViewer
- [ ] RegexTester
- [ ] UrlInspector
- [ ] MarkdownPreview

## Mobile (30)

Use React Native primitives. Exercise touch and accessibility in native builds separately from web previews.

- [ ] ActionSheet
- [ ] BottomSheet
- [ ] FloatingActionButton
- [ ] TabBar
- [ ] NavigationBar
- [ ] BackButton
- [ ] LargeTitle
- [ ] ListRow
- [ ] InsetList
- [ ] SectionHeader
- [ ] DisclosureRow
- [ ] CheckRow
- [ ] SelectionSheet
- [ ] StepControl
- [ ] SwipeRow
- [ ] PullToRefresh
- [ ] PageDots
- [ ] PagingView
- [ ] NumericPad
- [ ] PinPad
- [ ] DialPad
- [ ] SafeScreen
- [ ] KeyboardScreen
- [ ] ActivityOverlay
- [ ] InlineNotice
- [ ] ActionTile
- [ ] LongPressButton
- [ ] ProgressButton
- [ ] TouchSegment
- [ ] TouchRating
