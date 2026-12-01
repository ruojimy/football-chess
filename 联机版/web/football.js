//region block: polyfills
(function () {
  if (typeof globalThis === 'object')
    return;
  Object.defineProperty(Object.prototype, '__magic__', {get: function () {
    return this;
  }, configurable: true});
  __magic__.globalThis = __magic__;
  delete Object.prototype.__magic__;
}());
if (typeof Math.imul === 'undefined') {
  Math.imul = function imul(a, b) {
    return (a & 4.29490176E9) * (b & 65535) + (a & 65535) * (b | 0) | 0;
  };
}
if (typeof ArrayBuffer.isView === 'undefined') {
  ArrayBuffer.isView = function (a) {
    return a != null && a.__proto__ != null && a.__proto__.__proto__ === Int8Array.prototype.__proto__;
  };
}
if (typeof Array.prototype.fill === 'undefined') {
  // Polyfill from https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/fill#Polyfill
  Object.defineProperty(Array.prototype, 'fill', {value: function (value) {
    // Steps 1-2.
    if (this == null) {
      throw new TypeError('this is null or not defined');
    }
    var O = Object(this); // Steps 3-5.
    var len = O.length >>> 0; // Steps 6-7.
    var start = arguments[1];
    var relativeStart = start >> 0; // Step 8.
    var k = relativeStart < 0 ? Math.max(len + relativeStart, 0) : Math.min(relativeStart, len); // Steps 9-10.
    var end = arguments[2];
    var relativeEnd = end === undefined ? len : end >> 0; // Step 11.
    var finalValue = relativeEnd < 0 ? Math.max(len + relativeEnd, 0) : Math.min(relativeEnd, len); // Step 12.
    while (k < finalValue) {
      O[k] = value;
      k++;
    }
    ; // Step 13.
    return O;
  }});
}
[Int8Array, Int16Array, Uint16Array, Int32Array, Float32Array, Float64Array].forEach(function (TypedArray) {
  if (typeof TypedArray.prototype.fill === 'undefined') {
    Object.defineProperty(TypedArray.prototype, 'fill', {value: Array.prototype.fill});
  }
});
if (typeof Math.clz32 === 'undefined') {
  Math.clz32 = function (log, LN2) {
    return function (x) {
      var asUint = x >>> 0;
      if (asUint === 0) {
        return 32;
      }
      return 31 - (log(asUint) / LN2 | 0) | 0; // the "| 0" acts like math.floor
    };
  }(Math.log, Math.LN2);
}
//endregion
(function (factory) {
  if (typeof define === 'function' && define.amd)
    define(['exports'], factory);
  else if (typeof exports === 'object')
    factory(module.exports);
  else
    globalThis.football = factory(typeof football === 'undefined' ? {} : football);
}(function (_) {
  'use strict';
  //region block: imports
  var imul = Math.imul;
  var isView = ArrayBuffer.isView;
  var clz32 = Math.clz32;
  //endregion
  //region block: pre-declaration
  initMetadataForInterface(CharSequence, 'CharSequence');
  initMetadataForInterface(Comparable, 'Comparable');
  initMetadataForClass(Number_0, 'Number');
  initMetadataForObject(Unit, 'Unit');
  initMetadataForClass(_no_name_provided__qut3iv);
  initMetadataForClass(Char, 'Char', VOID, VOID, [Comparable]);
  initMetadataForInterface(Collection, 'Collection');
  initMetadataForInterface(KtList, 'List', VOID, VOID, [Collection]);
  initMetadataForInterface(Entry, 'Entry');
  initMetadataForInterface(KtMap, 'Map');
  initMetadataForInterface(KtSet, 'Set', VOID, VOID, [Collection]);
  initMetadataForCompanion(Companion);
  initMetadataForClass(Enum, 'Enum', VOID, VOID, [Comparable]);
  initMetadataForCompanion(Companion_0);
  initMetadataForClass(Long, 'Long', VOID, Number_0, [Number_0, Comparable]);
  initMetadataForInterface(FunctionAdapter, 'FunctionAdapter');
  initMetadataForClass(arrayIterator$1);
  initMetadataForObject(Digit, 'Digit');
  initMetadataForInterface(Comparator, 'Comparator');
  initMetadataForClass(AbstractCollection, 'AbstractCollection', VOID, VOID, [Collection]);
  initMetadataForClass(AbstractMutableCollection, 'AbstractMutableCollection', VOID, AbstractCollection, [AbstractCollection, Collection]);
  initMetadataForClass(IteratorImpl, 'IteratorImpl');
  initMetadataForClass(ListIteratorImpl, 'ListIteratorImpl', VOID, IteratorImpl);
  initMetadataForClass(AbstractMutableList, 'AbstractMutableList', VOID, AbstractMutableCollection, [AbstractMutableCollection, KtList, Collection]);
  initMetadataForClass(AbstractMap, 'AbstractMap', VOID, VOID, [KtMap]);
  initMetadataForClass(AbstractMutableMap, 'AbstractMutableMap', VOID, AbstractMap, [AbstractMap, KtMap]);
  initMetadataForClass(AbstractMutableSet, 'AbstractMutableSet', VOID, AbstractMutableCollection, [AbstractMutableCollection, Collection, KtSet]);
  initMetadataForCompanion(Companion_1);
  initMetadataForClass(ArrayList, 'ArrayList', ArrayList_init_$Create$, AbstractMutableList, [AbstractMutableList, KtList, Collection]);
  initMetadataForClass(HashMap, 'HashMap', HashMap_init_$Create$, AbstractMutableMap, [AbstractMutableMap, KtMap]);
  initMetadataForClass(HashMapEntrySetBase, 'HashMapEntrySetBase', VOID, AbstractMutableSet, [Collection, KtSet, AbstractMutableSet]);
  initMetadataForClass(HashMapEntrySet, 'HashMapEntrySet', VOID, HashMapEntrySetBase);
  initMetadataForCompanion(Companion_2);
  initMetadataForClass(Itr, 'Itr');
  initMetadataForClass(EntriesItr, 'EntriesItr', VOID, Itr);
  initMetadataForClass(EntryRef, 'EntryRef', VOID, VOID, [Entry]);
  function containsAllEntries(m) {
    var tmp$ret$0;
    $l$block_0: {
      // Inline function 'kotlin.collections.all' call
      var tmp;
      if (isInterface(m, Collection)) {
        tmp = m.isEmpty_y1axqb_k$();
      } else {
        tmp = false;
      }
      if (tmp) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
      var tmp0_iterator = m.iterator_jk1svi_k$();
      while (tmp0_iterator.hasNext_bitz1p_k$()) {
        var element = tmp0_iterator.next_20eer_k$();
        // Inline function 'kotlin.collections.InternalMap.containsAllEntries.<anonymous>' call
        // Inline function 'kotlin.js.unsafeCast' call
        // Inline function 'kotlin.js.asDynamic' call
        var entry = element;
        var tmp_0;
        if (!(entry == null) ? isInterface(entry, Entry) : false) {
          tmp_0 = this.containsOtherEntry_yvdc55_k$(entry);
        } else {
          tmp_0 = false;
        }
        if (!tmp_0) {
          tmp$ret$0 = false;
          break $l$block_0;
        }
      }
      tmp$ret$0 = true;
    }
    return tmp$ret$0;
  }
  initMetadataForInterface(InternalMap, 'InternalMap');
  initMetadataForClass(InternalHashMap, 'InternalHashMap', InternalHashMap_init_$Create$, VOID, [InternalMap]);
  initMetadataForClass(LinkedHashMap, 'LinkedHashMap', LinkedHashMap_init_$Create$, HashMap, [HashMap, KtMap]);
  initMetadataForInterface(Continuation, 'Continuation');
  initMetadataForClass(InterceptedCoroutine, 'InterceptedCoroutine', VOID, VOID, [Continuation]);
  initMetadataForClass(CoroutineImpl, 'CoroutineImpl', VOID, InterceptedCoroutine, [InterceptedCoroutine, Continuation]);
  initMetadataForObject(CompletedContinuation, 'CompletedContinuation', VOID, VOID, [Continuation]);
  initMetadataForClass(_no_name_provided__qut3iv_0, VOID, VOID, CoroutineImpl);
  initMetadataForClass(Exception, 'Exception', Exception_init_$Create$, Error);
  initMetadataForClass(RuntimeException, 'RuntimeException', RuntimeException_init_$Create$, Exception);
  initMetadataForClass(IllegalArgumentException, 'IllegalArgumentException', IllegalArgumentException_init_$Create$, RuntimeException);
  initMetadataForClass(IndexOutOfBoundsException, 'IndexOutOfBoundsException', IndexOutOfBoundsException_init_$Create$, RuntimeException);
  initMetadataForClass(IllegalStateException, 'IllegalStateException', IllegalStateException_init_$Create$, RuntimeException);
  initMetadataForClass(UnsupportedOperationException, 'UnsupportedOperationException', UnsupportedOperationException_init_$Create$, RuntimeException);
  initMetadataForClass(NoSuchElementException, 'NoSuchElementException', NoSuchElementException_init_$Create$, RuntimeException);
  initMetadataForClass(Error_0, 'Error', Error_init_$Create$, Error);
  initMetadataForClass(ArithmeticException, 'ArithmeticException', ArithmeticException_init_$Create$, RuntimeException);
  initMetadataForClass(ConcurrentModificationException, 'ConcurrentModificationException', ConcurrentModificationException_init_$Create$, RuntimeException);
  initMetadataForClass(NullPointerException, 'NullPointerException', NullPointerException_init_$Create$, RuntimeException);
  initMetadataForClass(NoWhenBranchMatchedException, 'NoWhenBranchMatchedException', NoWhenBranchMatchedException_init_$Create$, RuntimeException);
  initMetadataForClass(ClassCastException, 'ClassCastException', ClassCastException_init_$Create$, RuntimeException);
  initMetadataForClass(StringBuilder, 'StringBuilder', StringBuilder_init_$Create$_0, VOID, [CharSequence]);
  initMetadataForClass(IteratorImpl_0, 'IteratorImpl');
  initMetadataForCompanion(Companion_3);
  initMetadataForClass(AbstractList, 'AbstractList', VOID, AbstractCollection, [AbstractCollection, KtList]);
  initMetadataForCompanion(Companion_4);
  initMetadataForCompanion(Companion_5);
  initMetadataForObject(EmptyList, 'EmptyList', VOID, VOID, [KtList]);
  initMetadataForObject(EmptyIterator, 'EmptyIterator');
  initMetadataForClass(ArrayAsCollection, 'ArrayAsCollection', VOID, VOID, [Collection]);
  initMetadataForClass(IntIterator, 'IntIterator');
  initMetadataForInterface(Sequence, 'Sequence');
  initMetadataForClass(SequenceScope, 'SequenceScope', VOID, VOID, VOID, [1]);
  initMetadataForClass(SequenceBuilderIterator, 'SequenceBuilderIterator', SequenceBuilderIterator, SequenceScope, [SequenceScope, Continuation], [1]);
  initMetadataForClass(_no_name_provided__qut3iv_1, VOID, VOID, VOID, [Sequence]);
  initMetadataForClass(TransformingSequence$iterator$1);
  initMetadataForClass(TransformingSequence, 'TransformingSequence', VOID, VOID, [Sequence]);
  initMetadataForClass(FilteringSequence$iterator$1);
  initMetadataForClass(FilteringSequence, 'FilteringSequence', VOID, VOID, [Sequence]);
  initMetadataForClass(FlatteningSequence$iterator$1);
  initMetadataForClass(FlatteningSequence, 'FlatteningSequence', VOID, VOID, [Sequence]);
  initMetadataForObject(Key, 'Key');
  function releaseInterceptedContinuation(continuation) {
  }
  initMetadataForInterface(ContinuationInterceptor, 'ContinuationInterceptor');
  initMetadataForObject(EmptyCoroutineContext, 'EmptyCoroutineContext');
  initMetadataForClass(CoroutineSingletons, 'CoroutineSingletons', VOID, Enum);
  initMetadataForClass(EnumEntriesList, 'EnumEntriesList', VOID, AbstractList, [KtList, AbstractList]);
  initMetadataForClass(Random, 'Random');
  initMetadataForObject(Default, 'Default', VOID, Random);
  initMetadataForCompanion(Companion_6);
  initMetadataForClass(XorWowRandom, 'XorWowRandom', VOID, Random);
  initMetadataForCompanion(Companion_7);
  initMetadataForClass(IntProgression, 'IntProgression');
  initMetadataForClass(IntRange, 'IntRange', VOID, IntProgression);
  initMetadataForClass(IntProgressionIterator, 'IntProgressionIterator', VOID, IntIterator);
  initMetadataForCompanion(Companion_8);
  initMetadataForClass(DelimitedRangesSequence$iterator$1);
  initMetadataForClass(DelimitedRangesSequence, 'DelimitedRangesSequence', VOID, VOID, [Sequence]);
  initMetadataForCompanion(Companion_9);
  initMetadataForClass(Failure, 'Failure');
  initMetadataForClass(NotImplementedError, 'NotImplementedError', NotImplementedError, Error_0);
  initMetadataForClass(Triple, 'Triple');
  initMetadataForClass(Pair, 'Pair');
  initMetadataForClass(EvaluationWeights, 'EvaluationWeights', EvaluationWeights);
  initMetadataForClass(StrategicChessballAi, 'StrategicChessballAi');
  initMetadataForCompanion(Companion_10);
  initMetadataForClass(sam$kotlin_Comparator$0, 'sam$kotlin_Comparator$0', VOID, VOID, [Comparator, FunctionAdapter]);
  initMetadataForClass(CppSoftwareAiPort, 'CppSoftwareAiPort');
  initMetadataForClass(MoveType, 'MoveType', VOID, Enum);
  initMetadataForClass(LayoutProfile, 'LayoutProfile', VOID, Enum);
  initMetadataForClass(SearchMove, 'SearchMove');
  initMetadataForClass(BallInfo, 'BallInfo');
  initMetadataForClass(FoundPiece, 'FoundPiece');
  initMetadataForClass(Cell, 'Cell');
  initMetadataForClass(ChessboardAnalysis, 'ChessboardAnalysis');
  initMetadataForClass(AiKickMemory, 'AiKickMemory', AiKickMemory);
  initMetadataForObject(ChessballRules, 'ChessballRules');
  initMetadataForClass(Side, 'Side', VOID, Enum);
  initMetadataForClass(PieceKind, 'PieceKind', VOID, Enum);
  initMetadataForClass(Piece, 'Piece');
  initMetadataForClass(Terrain, 'Terrain', VOID, Enum);
  initMetadataForClass(Square, 'Square');
  initMetadataForClass(Position, 'Position');
  initMetadataForCompanion(Companion_11);
  initMetadataForLambda(Board$positions$slambda, CoroutineImpl, VOID, [1]);
  initMetadataForClass(Board, 'Board');
  initMetadataForClass(GamePhase, 'GamePhase', VOID, Enum);
  initMetadataForClass(Layout, 'Layout');
  initMetadataForClass(PlaceBall, 'PlaceBall');
  initMetadataForClass(Move, 'Move');
  initMetadataForClass(Kick, 'Kick');
  initMetadataForClass(Catch, 'Catch');
  initMetadataForClass(ActionRecord, 'ActionRecord');
  initMetadataForClass(PositionVisit, 'PositionVisit');
  initMetadataForCompanion(Companion_12);
  initMetadataForClass(GameState, 'GameState', GameState);
  initMetadataForClass(RuleResult, 'RuleResult');
  initMetadataForClass(FootballMatch, 'FootballMatch', FootballMatch);
  initMetadataForClass(FootballBot, 'FootballBot');
  //endregion
  function CharSequence() {
  }
  function Comparable() {
  }
  function Number_0() {
  }
  function Unit() {
  }
  protoOf(Unit).toString = function () {
    return 'kotlin.Unit';
  };
  var Unit_instance;
  function Unit_getInstance() {
    return Unit_instance;
  }
  function toList(_this__u8e3s4) {
    switch (_this__u8e3s4.length) {
      case 0:
        return emptyList();
      case 1:
        return listOf(_this__u8e3s4[0]);
      default:
        return toMutableList(_this__u8e3s4);
    }
  }
  function toMutableList(_this__u8e3s4) {
    return ArrayList_init_$Create$_1(asCollection(_this__u8e3s4));
  }
  function single(_this__u8e3s4) {
    var tmp;
    switch (_this__u8e3s4.length) {
      case 0:
        throw NoSuchElementException_init_$Create$_0('Array is empty.');
      case 1:
        tmp = _this__u8e3s4[0];
        break;
      default:
        throw IllegalArgumentException_init_$Create$_0('Array has more than one element.');
    }
    return tmp;
  }
  function indexOf(_this__u8e3s4, element) {
    if (element == null) {
      var inductionVariable = 0;
      var last = _this__u8e3s4.length - 1 | 0;
      if (inductionVariable <= last)
        do {
          var index = inductionVariable;
          inductionVariable = inductionVariable + 1 | 0;
          if (_this__u8e3s4[index] == null) {
            return index;
          }
        }
         while (inductionVariable <= last);
    } else {
      var inductionVariable_0 = 0;
      var last_0 = _this__u8e3s4.length - 1 | 0;
      if (inductionVariable_0 <= last_0)
        do {
          var index_0 = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + 1 | 0;
          if (equals(element, _this__u8e3s4[index_0])) {
            return index_0;
          }
        }
         while (inductionVariable_0 <= last_0);
    }
    return -1;
  }
  function contains(_this__u8e3s4, element) {
    return indexOf(_this__u8e3s4, element) >= 0;
  }
  function get_lastIndex(_this__u8e3s4) {
    return _this__u8e3s4.length - 1 | 0;
  }
  function joinToString(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
    separator = separator === VOID ? ', ' : separator;
    prefix = prefix === VOID ? '' : prefix;
    postfix = postfix === VOID ? '' : postfix;
    limit = limit === VOID ? -1 : limit;
    truncated = truncated === VOID ? '...' : truncated;
    transform = transform === VOID ? null : transform;
    return joinTo(_this__u8e3s4, StringBuilder_init_$Create$_0(), separator, prefix, postfix, limit, truncated, transform).toString();
  }
  function joinTo(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
    separator = separator === VOID ? ', ' : separator;
    prefix = prefix === VOID ? '' : prefix;
    postfix = postfix === VOID ? '' : postfix;
    limit = limit === VOID ? -1 : limit;
    truncated = truncated === VOID ? '...' : truncated;
    transform = transform === VOID ? null : transform;
    buffer.append_jgojdo_k$(prefix);
    var count = 0;
    var inductionVariable = 0;
    var last = _this__u8e3s4.length;
    $l$loop: while (inductionVariable < last) {
      var element = _this__u8e3s4[inductionVariable];
      inductionVariable = inductionVariable + 1 | 0;
      count = count + 1 | 0;
      if (count > 1) {
        buffer.append_jgojdo_k$(separator);
      }
      if (limit < 0 || count <= limit) {
        appendElement(buffer, element, transform);
      } else
        break $l$loop;
    }
    if (limit >= 0 && count > limit) {
      buffer.append_jgojdo_k$(truncated);
    }
    buffer.append_jgojdo_k$(postfix);
    return buffer;
  }
  function getOrNull(_this__u8e3s4, index) {
    return (0 <= index ? index <= (_this__u8e3s4.length - 1 | 0) : false) ? _this__u8e3s4[index] : null;
  }
  function joinToString_0(_this__u8e3s4, separator, prefix, postfix, limit, truncated, transform) {
    separator = separator === VOID ? ', ' : separator;
    prefix = prefix === VOID ? '' : prefix;
    postfix = postfix === VOID ? '' : postfix;
    limit = limit === VOID ? -1 : limit;
    truncated = truncated === VOID ? '...' : truncated;
    transform = transform === VOID ? null : transform;
    return joinTo_0(_this__u8e3s4, StringBuilder_init_$Create$_0(), separator, prefix, postfix, limit, truncated, transform).toString();
  }
  function joinTo_0(_this__u8e3s4, buffer, separator, prefix, postfix, limit, truncated, transform) {
    separator = separator === VOID ? ', ' : separator;
    prefix = prefix === VOID ? '' : prefix;
    postfix = postfix === VOID ? '' : postfix;
    limit = limit === VOID ? -1 : limit;
    truncated = truncated === VOID ? '...' : truncated;
    transform = transform === VOID ? null : transform;
    buffer.append_jgojdo_k$(prefix);
    var count = 0;
    var tmp0_iterator = _this__u8e3s4.iterator_jk1svi_k$();
    $l$loop: while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var element = tmp0_iterator.next_20eer_k$();
      count = count + 1 | 0;
      if (count > 1) {
        buffer.append_jgojdo_k$(separator);
      }
      if (limit < 0 || count <= limit) {
        appendElement(buffer, element, transform);
      } else
        break $l$loop;
    }
    if (limit >= 0 && count > limit) {
      buffer.append_jgojdo_k$(truncated);
    }
    buffer.append_jgojdo_k$(postfix);
    return buffer;
  }
  function take(_this__u8e3s4, n) {
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.contracts.contract' call
    if (!(n >= 0)) {
      // Inline function 'kotlin.collections.take.<anonymous>' call
      var message = 'Requested element count ' + n + ' is less than zero.';
      throw IllegalArgumentException_init_$Create$_0(toString_1(message));
    }
    if (n === 0)
      return emptyList();
    if (isInterface(_this__u8e3s4, Collection)) {
      if (n >= _this__u8e3s4.get_size_woubt6_k$())
        return toList_0(_this__u8e3s4);
      if (n === 1)
        return listOf(first(_this__u8e3s4));
    }
    var count = 0;
    var list = ArrayList_init_$Create$_0(n);
    var tmp0_iterator = _this__u8e3s4.iterator_jk1svi_k$();
    $l$loop: while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var item = tmp0_iterator.next_20eer_k$();
      list.add_utx5q5_k$(item);
      count = count + 1 | 0;
      if (count === n)
        break $l$loop;
    }
    return optimizeReadOnlyList(list);
  }
  function plus(_this__u8e3s4, elements) {
    if (isInterface(elements, Collection)) {
      var result = ArrayList_init_$Create$_0(_this__u8e3s4.get_size_woubt6_k$() + elements.get_size_woubt6_k$() | 0);
      result.addAll_h3ej1q_k$(_this__u8e3s4);
      result.addAll_h3ej1q_k$(elements);
      return result;
    } else {
      var result_0 = ArrayList_init_$Create$_1(_this__u8e3s4);
      addAll(result_0, elements);
      return result_0;
    }
  }
  function randomOrNull(_this__u8e3s4, random) {
    if (_this__u8e3s4.isEmpty_y1axqb_k$())
      return null;
    return elementAt(_this__u8e3s4, random.nextInt_kn2qxo_k$(_this__u8e3s4.get_size_woubt6_k$()));
  }
  function random(_this__u8e3s4, random) {
    if (_this__u8e3s4.isEmpty_y1axqb_k$())
      throw NoSuchElementException_init_$Create$_0('Collection is empty.');
    return elementAt(_this__u8e3s4, random.nextInt_kn2qxo_k$(_this__u8e3s4.get_size_woubt6_k$()));
  }
  function plus_0(_this__u8e3s4, element) {
    var result = ArrayList_init_$Create$_0(_this__u8e3s4.get_size_woubt6_k$() + 1 | 0);
    result.addAll_h3ej1q_k$(_this__u8e3s4);
    result.add_utx5q5_k$(element);
    return result;
  }
  function toIntArray(_this__u8e3s4) {
    var result = new Int32Array(_this__u8e3s4.get_size_woubt6_k$());
    var index = 0;
    var tmp0_iterator = _this__u8e3s4.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var element = tmp0_iterator.next_20eer_k$();
      var tmp1 = index;
      index = tmp1 + 1 | 0;
      result[tmp1] = element;
    }
    return result;
  }
  function getOrNull_0(_this__u8e3s4, index) {
    return (0 <= index ? index < _this__u8e3s4.get_size_woubt6_k$() : false) ? _this__u8e3s4.get_c1px32_k$(index) : null;
  }
  function toList_0(_this__u8e3s4) {
    if (isInterface(_this__u8e3s4, Collection)) {
      var tmp;
      switch (_this__u8e3s4.get_size_woubt6_k$()) {
        case 0:
          tmp = emptyList();
          break;
        case 1:
          var tmp_0;
          if (isInterface(_this__u8e3s4, KtList)) {
            tmp_0 = _this__u8e3s4.get_c1px32_k$(0);
          } else {
            tmp_0 = _this__u8e3s4.iterator_jk1svi_k$().next_20eer_k$();
          }

          tmp = listOf(tmp_0);
          break;
        default:
          tmp = toMutableList_0(_this__u8e3s4);
          break;
      }
      return tmp;
    }
    return optimizeReadOnlyList(toMutableList_1(_this__u8e3s4));
  }
  function first(_this__u8e3s4) {
    if (isInterface(_this__u8e3s4, KtList))
      return first_0(_this__u8e3s4);
    else {
      var iterator = _this__u8e3s4.iterator_jk1svi_k$();
      if (!iterator.hasNext_bitz1p_k$())
        throw NoSuchElementException_init_$Create$_0('Collection is empty.');
      return iterator.next_20eer_k$();
    }
  }
  function sortedWith(_this__u8e3s4, comparator) {
    if (isInterface(_this__u8e3s4, Collection)) {
      if (_this__u8e3s4.get_size_woubt6_k$() <= 1)
        return toList_0(_this__u8e3s4);
      // Inline function 'kotlin.apply' call
      // Inline function 'kotlin.collections.toTypedArray' call
      var tmp = copyToArray(_this__u8e3s4);
      var this_0 = isArray(tmp) ? tmp : THROW_CCE();
      // Inline function 'kotlin.contracts.contract' call
      // Inline function 'kotlin.collections.sortedWith.<anonymous>' call
      sortWith(this_0, comparator);
      return asList(this_0);
    }
    // Inline function 'kotlin.apply' call
    var this_1 = toMutableList_1(_this__u8e3s4);
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'kotlin.collections.sortedWith.<anonymous>' call
    sortWith_0(this_1, comparator);
    return this_1;
  }
  function elementAt(_this__u8e3s4, index) {
    if (isInterface(_this__u8e3s4, KtList))
      return _this__u8e3s4.get_c1px32_k$(index);
    return elementAtOrElse(_this__u8e3s4, index, elementAt$lambda(index));
  }
  function toMutableList_0(_this__u8e3s4) {
    return ArrayList_init_$Create$_1(_this__u8e3s4);
  }
  function toMutableList_1(_this__u8e3s4) {
    if (isInterface(_this__u8e3s4, Collection))
      return toMutableList_0(_this__u8e3s4);
    return toCollection(_this__u8e3s4, ArrayList_init_$Create$());
  }
  function first_0(_this__u8e3s4) {
    if (_this__u8e3s4.isEmpty_y1axqb_k$())
      throw NoSuchElementException_init_$Create$_0('List is empty.');
    return _this__u8e3s4.get_c1px32_k$(0);
  }
  function elementAtOrElse(_this__u8e3s4, index, defaultValue) {
    // Inline function 'kotlin.contracts.contract' call
    if (isInterface(_this__u8e3s4, KtList)) {
      // Inline function 'kotlin.collections.getOrElse' call
      // Inline function 'kotlin.contracts.contract' call
      return (0 <= index ? index < _this__u8e3s4.get_size_woubt6_k$() : false) ? _this__u8e3s4.get_c1px32_k$(index) : defaultValue(index);
    }
    if (index < 0)
      return defaultValue(index);
    var iterator = _this__u8e3s4.iterator_jk1svi_k$();
    var count = 0;
    while (iterator.hasNext_bitz1p_k$()) {
      var element = iterator.next_20eer_k$();
      var tmp0 = count;
      count = tmp0 + 1 | 0;
      if (index === tmp0)
        return element;
    }
    return defaultValue(index);
  }
  function toCollection(_this__u8e3s4, destination) {
    var tmp0_iterator = _this__u8e3s4.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var item = tmp0_iterator.next_20eer_k$();
      destination.add_utx5q5_k$(item);
    }
    return destination;
  }
  function elementAt$lambda($index) {
    return function (it) {
      throw IndexOutOfBoundsException_init_$Create$_0("Collection doesn't contain element at index " + $index + '.');
    };
  }
  function until(_this__u8e3s4, to) {
    if (to <= -2147483648)
      return Companion_getInstance_7().EMPTY_1;
    return numberRangeToNumber(_this__u8e3s4, to - 1 | 0);
  }
  function downTo(_this__u8e3s4, to) {
    return Companion_instance_8.fromClosedRange_y6bqsv_k$(_this__u8e3s4, to, -1);
  }
  function coerceAtMost(_this__u8e3s4, maximumValue) {
    return _this__u8e3s4 > maximumValue ? maximumValue : _this__u8e3s4;
  }
  function coerceIn(_this__u8e3s4, minimumValue, maximumValue) {
    if (minimumValue > maximumValue)
      throw IllegalArgumentException_init_$Create$_0('Cannot coerce value to an empty range: maximum ' + maximumValue + ' is less than minimum ' + minimumValue + '.');
    if (_this__u8e3s4 < minimumValue)
      return minimumValue;
    if (_this__u8e3s4 > maximumValue)
      return maximumValue;
    return _this__u8e3s4;
  }
  function coerceAtLeast(_this__u8e3s4, minimumValue) {
    return _this__u8e3s4 < minimumValue ? minimumValue : _this__u8e3s4;
  }
  function toList_1(_this__u8e3s4) {
    var it = _this__u8e3s4.iterator_jk1svi_k$();
    if (!it.hasNext_bitz1p_k$())
      return emptyList();
    var element = it.next_20eer_k$();
    if (!it.hasNext_bitz1p_k$())
      return listOf(element);
    var dst = ArrayList_init_$Create$();
    dst.add_utx5q5_k$(element);
    while (it.hasNext_bitz1p_k$()) {
      dst.add_utx5q5_k$(it.next_20eer_k$());
    }
    return dst;
  }
  function map(_this__u8e3s4, transform) {
    return new TransformingSequence(_this__u8e3s4, transform);
  }
  function filter(_this__u8e3s4, predicate) {
    return new FilteringSequence(_this__u8e3s4, true, predicate);
  }
  function flatMap(_this__u8e3s4, transform) {
    return new FlatteningSequence(_this__u8e3s4, transform, Sequence$iterator$ref());
  }
  function firstOrNull(_this__u8e3s4) {
    var iterator = _this__u8e3s4.iterator_jk1svi_k$();
    if (!iterator.hasNext_bitz1p_k$())
      return null;
    return iterator.next_20eer_k$();
  }
  function mapNotNull(_this__u8e3s4, transform) {
    return filterNotNull(new TransformingSequence(_this__u8e3s4, transform));
  }
  function filterNotNull(_this__u8e3s4) {
    var tmp = filterNot(_this__u8e3s4, filterNotNull$lambda);
    return isInterface(tmp, Sequence) ? tmp : THROW_CCE();
  }
  function filterNot(_this__u8e3s4, predicate) {
    return new FilteringSequence(_this__u8e3s4, false, predicate);
  }
  function asIterable(_this__u8e3s4) {
    // Inline function 'kotlin.collections.Iterable' call
    return new _no_name_provided__qut3iv(_this__u8e3s4);
  }
  function Sequence$iterator$ref() {
    var l = function (p0) {
      return p0.iterator_jk1svi_k$();
    };
    l.callableName = 'iterator';
    return l;
  }
  function filterNotNull$lambda(it) {
    return it == null;
  }
  function _no_name_provided__qut3iv($this_asIterable) {
    this.$this_asIterable_1 = $this_asIterable;
  }
  protoOf(_no_name_provided__qut3iv).iterator_jk1svi_k$ = function () {
    // Inline function 'kotlin.sequences.asIterable.<anonymous>' call
    return this.$this_asIterable_1.iterator_jk1svi_k$();
  };
  function _Char___init__impl__6a9atx(value) {
    return value;
  }
  function _get_value__a43j40($this) {
    return $this;
  }
  function _Char___init__impl__6a9atx_0(code) {
    // Inline function 'kotlin.UShort.toInt' call
    var tmp$ret$0 = _UShort___get_data__impl__g0245(code) & 65535;
    return _Char___init__impl__6a9atx(tmp$ret$0);
  }
  function Char__compareTo_impl_ypi4mb($this, other) {
    return _get_value__a43j40($this) - _get_value__a43j40(other) | 0;
  }
  function Char__minus_impl_a2frrh($this, other) {
    return _get_value__a43j40($this) - _get_value__a43j40(other) | 0;
  }
  function Char__toInt_impl_vasixd($this) {
    return _get_value__a43j40($this);
  }
  function toString($this) {
    // Inline function 'kotlin.js.unsafeCast' call
    return String.fromCharCode(_get_value__a43j40($this));
  }
  function Char() {
  }
  function KtList() {
  }
  function Collection() {
  }
  function Entry() {
  }
  function KtMap() {
  }
  function KtSet() {
  }
  function Companion() {
  }
  var Companion_instance;
  function Companion_getInstance() {
    return Companion_instance;
  }
  function Enum(name, ordinal) {
    this.name_1 = name;
    this.ordinal_1 = ordinal;
  }
  protoOf(Enum).compareTo_30rs7w_k$ = function (other) {
    return compareTo(this.ordinal_1, other.ordinal_1);
  };
  protoOf(Enum).compareTo_hpufkf_k$ = function (other) {
    return this.compareTo_30rs7w_k$(other instanceof Enum ? other : THROW_CCE());
  };
  protoOf(Enum).equals = function (other) {
    return this === other;
  };
  protoOf(Enum).hashCode = function () {
    return identityHashCode(this);
  };
  protoOf(Enum).toString = function () {
    return this.name_1;
  };
  function toString_0(_this__u8e3s4) {
    var tmp1_elvis_lhs = _this__u8e3s4 == null ? null : toString_1(_this__u8e3s4);
    return tmp1_elvis_lhs == null ? 'null' : tmp1_elvis_lhs;
  }
  function Companion_0() {
    Companion_instance_0 = this;
    this.MIN_VALUE_1 = new Long(0, -2147483648);
    this.MAX_VALUE_1 = new Long(-1, 2147483647);
    this.SIZE_BYTES_1 = 8;
    this.SIZE_BITS_1 = 64;
  }
  var Companion_instance_0;
  function Companion_getInstance_0() {
    if (Companion_instance_0 == null)
      new Companion_0();
    return Companion_instance_0;
  }
  function Long(low, high) {
    Companion_getInstance_0();
    Number_0.call(this);
    this.low_1 = low;
    this.high_1 = high;
  }
  protoOf(Long).compareTo_222nlo_k$ = function (other) {
    return compare(this, other);
  };
  protoOf(Long).compareTo_hpufkf_k$ = function (other) {
    return this.compareTo_222nlo_k$(other instanceof Long ? other : THROW_CCE());
  };
  protoOf(Long).plus_gdf42y_k$ = function (other) {
    return add(this, other);
  };
  protoOf(Long).div_c9tht9_k$ = function (other) {
    return divide(this, other);
  };
  protoOf(Long).unaryMinus_6uz0qp_k$ = function () {
    return this.inv_28kx_k$().plus_gdf42y_k$(new Long(1, 0));
  };
  protoOf(Long).inv_28kx_k$ = function () {
    return new Long(~this.low_1, ~this.high_1);
  };
  protoOf(Long).toInt_1tsl84_k$ = function () {
    return this.low_1;
  };
  protoOf(Long).toDouble_ygsx0s_k$ = function () {
    return toNumber(this);
  };
  protoOf(Long).toString = function () {
    return toStringImpl(this, 10);
  };
  protoOf(Long).equals = function (other) {
    var tmp;
    if (other instanceof Long) {
      tmp = equalsLong(this, other);
    } else {
      tmp = false;
    }
    return tmp;
  };
  protoOf(Long).hashCode = function () {
    return hashCode_0(this);
  };
  protoOf(Long).valueOf = function () {
    return this.toDouble_ygsx0s_k$();
  };
  function implement(interfaces) {
    var maxSize = 1;
    var masks = [];
    var inductionVariable = 0;
    var last = interfaces.length;
    while (inductionVariable < last) {
      var i = interfaces[inductionVariable];
      inductionVariable = inductionVariable + 1 | 0;
      var currentSize = maxSize;
      var tmp1_elvis_lhs = i.prototype.$imask$;
      var imask = tmp1_elvis_lhs == null ? i.$imask$ : tmp1_elvis_lhs;
      if (!(imask == null)) {
        masks.push(imask);
        currentSize = imask.length;
      }
      var iid = i.$metadata$.iid;
      var tmp;
      if (iid == null) {
        tmp = null;
      } else {
        // Inline function 'kotlin.let' call
        // Inline function 'kotlin.contracts.contract' call
        // Inline function 'kotlin.js.implement.<anonymous>' call
        tmp = bitMaskWith(iid);
      }
      var iidImask = tmp;
      if (!(iidImask == null)) {
        masks.push(iidImask);
        currentSize = Math.max(currentSize, iidImask.length);
      }
      if (currentSize > maxSize) {
        maxSize = currentSize;
      }
    }
    return compositeBitMask(maxSize, masks);
  }
  function bitMaskWith(activeBit) {
    var numberIndex = activeBit >> 5;
    var intArray = new Int32Array(numberIndex + 1 | 0);
    var positionInNumber = activeBit & 31;
    var numberWithSettledBit = 1 << positionInNumber;
    intArray[numberIndex] = intArray[numberIndex] | numberWithSettledBit;
    return intArray;
  }
  function compositeBitMask(capacity, masks) {
    var tmp = 0;
    var tmp_0 = new Int32Array(capacity);
    while (tmp < capacity) {
      var tmp_1 = tmp;
      var result = 0;
      var inductionVariable = 0;
      var last = masks.length;
      while (inductionVariable < last) {
        var mask = masks[inductionVariable];
        inductionVariable = inductionVariable + 1 | 0;
        if (tmp_1 < mask.length) {
          result = result | mask[tmp_1];
        }
      }
      tmp_0[tmp_1] = result;
      tmp = tmp + 1 | 0;
    }
    return tmp_0;
  }
  function isBitSet(_this__u8e3s4, possibleActiveBit) {
    var numberIndex = possibleActiveBit >> 5;
    if (numberIndex > _this__u8e3s4.length)
      return false;
    var positionInNumber = possibleActiveBit & 31;
    var numberWithSettledBit = 1 << positionInNumber;
    return !((_this__u8e3s4[numberIndex] & numberWithSettledBit) === 0);
  }
  function FunctionAdapter() {
  }
  function fillArrayVal(array, initValue) {
    var inductionVariable = 0;
    var last = array.length - 1 | 0;
    if (inductionVariable <= last)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        array[i] = initValue;
      }
       while (!(i === last));
    return array;
  }
  function arrayIterator(array) {
    return new arrayIterator$1(array);
  }
  function charArrayOf(arr) {
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'withType' call
    var type = 'CharArray';
    var array = new Uint16Array(arr);
    array.$type$ = type;
    return array;
  }
  function arrayIterator$1($array) {
    this.$array_1 = $array;
    this.index_1 = 0;
  }
  protoOf(arrayIterator$1).hasNext_bitz1p_k$ = function () {
    return !(this.index_1 === this.$array_1.length);
  };
  protoOf(arrayIterator$1).next_20eer_k$ = function () {
    var tmp;
    if (!(this.index_1 === this.$array_1.length)) {
      var tmp1 = this.index_1;
      this.index_1 = tmp1 + 1 | 0;
      tmp = this.$array_1[tmp1];
    } else {
      throw NoSuchElementException_init_$Create$_0('' + this.index_1);
    }
    return tmp;
  };
  function get_buf() {
    _init_properties_bitUtils_kt__nfcg4k();
    return buf;
  }
  var buf;
  function get_bufFloat64() {
    _init_properties_bitUtils_kt__nfcg4k();
    return bufFloat64;
  }
  var bufFloat64;
  var bufFloat32;
  function get_bufInt32() {
    _init_properties_bitUtils_kt__nfcg4k();
    return bufInt32;
  }
  var bufInt32;
  function get_lowIndex() {
    _init_properties_bitUtils_kt__nfcg4k();
    return lowIndex;
  }
  var lowIndex;
  function get_highIndex() {
    _init_properties_bitUtils_kt__nfcg4k();
    return highIndex;
  }
  var highIndex;
  function getNumberHashCode(obj) {
    _init_properties_bitUtils_kt__nfcg4k();
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.jsBitwiseOr' call
    // Inline function 'kotlin.js.asDynamic' call
    if ((obj | 0) === obj) {
      return numberToInt(obj);
    }
    get_bufFloat64()[0] = obj;
    return imul(get_bufInt32()[get_highIndex()], 31) + get_bufInt32()[get_lowIndex()] | 0;
  }
  var properties_initialized_bitUtils_kt_i2bo3e;
  function _init_properties_bitUtils_kt__nfcg4k() {
    if (!properties_initialized_bitUtils_kt_i2bo3e) {
      properties_initialized_bitUtils_kt_i2bo3e = true;
      buf = new ArrayBuffer(8);
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      bufFloat64 = new Float64Array(get_buf());
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      bufFloat32 = new Float32Array(get_buf());
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      bufInt32 = new Int32Array(get_buf());
      // Inline function 'kotlin.run' call
      // Inline function 'kotlin.contracts.contract' call
      // Inline function 'kotlin.js.lowIndex.<anonymous>' call
      get_bufFloat64()[0] = -1.0;
      lowIndex = !(get_bufInt32()[0] === 0) ? 1 : 0;
      highIndex = 1 - get_lowIndex() | 0;
    }
  }
  function charSequenceGet(a, index) {
    var tmp;
    if (isString(a)) {
      // Inline function 'kotlin.Char' call
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      var code = a.charCodeAt(index);
      var tmp_0;
      // Inline function 'kotlin.code' call
      var this_0 = _Char___init__impl__6a9atx(0);
      if (code < Char__toInt_impl_vasixd(this_0)) {
        tmp_0 = true;
      } else {
        // Inline function 'kotlin.code' call
        var this_1 = _Char___init__impl__6a9atx(65535);
        tmp_0 = code > Char__toInt_impl_vasixd(this_1);
      }
      if (tmp_0) {
        throw IllegalArgumentException_init_$Create$_0('Invalid Char code: ' + code);
      }
      tmp = numberToChar(code);
    } else {
      tmp = a.get_kdzpvg_k$(index);
    }
    return tmp;
  }
  function isString(a) {
    return typeof a === 'string';
  }
  function charSequenceLength(a) {
    var tmp;
    if (isString(a)) {
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      tmp = a.length;
    } else {
      tmp = a.get_length_g42xv3_k$();
    }
    return tmp;
  }
  function charSequenceSubSequence(a, startIndex, endIndex) {
    var tmp;
    if (isString(a)) {
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      tmp = a.substring(startIndex, endIndex);
    } else {
      tmp = a.subSequence_hm5hnj_k$(startIndex, endIndex);
    }
    return tmp;
  }
  function arrayToString(array) {
    return joinToString(array, ', ', '[', ']', VOID, VOID, arrayToString$lambda);
  }
  function arrayToString$lambda(it) {
    return toString_1(it);
  }
  function compareTo(a, b) {
    var tmp;
    switch (typeof a) {
      case 'number':
        var tmp_0;
        if (typeof b === 'number') {
          tmp_0 = doubleCompareTo(a, b);
        } else {
          if (b instanceof Long) {
            tmp_0 = doubleCompareTo(a, b.toDouble_ygsx0s_k$());
          } else {
            tmp_0 = primitiveCompareTo(a, b);
          }
        }

        tmp = tmp_0;
        break;
      case 'string':
      case 'boolean':
        tmp = primitiveCompareTo(a, b);
        break;
      default:
        tmp = compareToDoNotIntrinsicify(a, b);
        break;
    }
    return tmp;
  }
  function doubleCompareTo(a, b) {
    var tmp;
    if (a < b) {
      tmp = -1;
    } else if (a > b) {
      tmp = 1;
    } else if (a === b) {
      var tmp_0;
      if (a !== 0) {
        tmp_0 = 0;
      } else {
        // Inline function 'kotlin.js.asDynamic' call
        var ia = 1 / a;
        var tmp_1;
        // Inline function 'kotlin.js.asDynamic' call
        if (ia === 1 / b) {
          tmp_1 = 0;
        } else {
          if (ia < 0) {
            tmp_1 = -1;
          } else {
            tmp_1 = 1;
          }
        }
        tmp_0 = tmp_1;
      }
      tmp = tmp_0;
    } else if (a !== a) {
      tmp = b !== b ? 0 : 1;
    } else {
      tmp = -1;
    }
    return tmp;
  }
  function primitiveCompareTo(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
  }
  function compareToDoNotIntrinsicify(a, b) {
    return a.compareTo_hpufkf_k$(b);
  }
  function identityHashCode(obj) {
    return getObjectHashCode(obj);
  }
  function getObjectHashCode(obj) {
    // Inline function 'kotlin.js.jsIn' call
    if (!('kotlinHashCodeValue$' in obj)) {
      var hash = calculateRandomHash();
      var descriptor = new Object();
      descriptor.value = hash;
      descriptor.enumerable = false;
      Object.defineProperty(obj, 'kotlinHashCodeValue$', descriptor);
    }
    // Inline function 'kotlin.js.unsafeCast' call
    return obj['kotlinHashCodeValue$'];
  }
  function calculateRandomHash() {
    // Inline function 'kotlin.js.jsBitwiseOr' call
    return Math.random() * 4.294967296E9 | 0;
  }
  function objectCreate(proto) {
    proto = proto === VOID ? null : proto;
    return Object.create(proto);
  }
  function defineProp(obj, name, getter, setter) {
    return Object.defineProperty(obj, name, {configurable: true, get: getter, set: setter});
  }
  function toString_1(o) {
    var tmp;
    if (o == null) {
      tmp = 'null';
    } else if (isArrayish(o)) {
      tmp = '[...]';
    } else if (!(typeof o.toString === 'function')) {
      tmp = anyToString(o);
    } else {
      // Inline function 'kotlin.js.unsafeCast' call
      tmp = o.toString();
    }
    return tmp;
  }
  function anyToString(o) {
    return Object.prototype.toString.call(o);
  }
  function hashCode(obj) {
    if (obj == null)
      return 0;
    var typeOf = typeof obj;
    var tmp;
    switch (typeOf) {
      case 'object':
        tmp = 'function' === typeof obj.hashCode ? obj.hashCode() : getObjectHashCode(obj);
        break;
      case 'function':
        tmp = getObjectHashCode(obj);
        break;
      case 'number':
        tmp = getNumberHashCode(obj);
        break;
      case 'boolean':
        // Inline function 'kotlin.js.unsafeCast' call

        tmp = getBooleanHashCode(obj);
        break;
      case 'string':
        tmp = getStringHashCode(String(obj));
        break;
      case 'bigint':
        tmp = getBigIntHashCode(obj);
        break;
      case 'symbol':
        tmp = getSymbolHashCode(obj);
        break;
      default:
        tmp = function () {
          throw new Error('Unexpected typeof `' + typeOf + '`');
        }();
        break;
    }
    return tmp;
  }
  function getBooleanHashCode(value) {
    return value ? 1231 : 1237;
  }
  function getStringHashCode(str) {
    var hash = 0;
    var length = str.length;
    var inductionVariable = 0;
    var last = length - 1 | 0;
    if (inductionVariable <= last)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        // Inline function 'kotlin.js.asDynamic' call
        var code = str.charCodeAt(i);
        hash = imul(hash, 31) + code | 0;
      }
       while (!(i === last));
    return hash;
  }
  function getBigIntHashCode(value) {
    var shiftNumber = BigInt(32);
    var MASK = BigInt(4.294967295E9);
    var bigNumber = value < 0 ? -value : value;
    var hashCode = 0;
    var signum = value < 0 ? -1 : 1;
    while (bigNumber != 0) {
      // Inline function 'kotlin.js.unsafeCast' call
      var chunk = Number(bigNumber & MASK);
      hashCode = imul(31, hashCode) + chunk | 0;
      bigNumber = bigNumber >> shiftNumber;
    }
    return imul(hashCode, signum);
  }
  function getSymbolHashCode(value) {
    var hashCodeMap = symbolIsSharable(value) ? getSymbolMap() : getSymbolWeakMap();
    var cachedHashCode = hashCodeMap.get(value);
    if (cachedHashCode !== VOID)
      return cachedHashCode;
    var hash = calculateRandomHash();
    hashCodeMap.set(value, hash);
    return hash;
  }
  function symbolIsSharable(symbol) {
    return Symbol.keyFor(symbol) != VOID;
  }
  function getSymbolMap() {
    if (symbolMap === VOID) {
      symbolMap = new Map();
    }
    return symbolMap;
  }
  function getSymbolWeakMap() {
    if (symbolWeakMap === VOID) {
      symbolWeakMap = new WeakMap();
    }
    return symbolWeakMap;
  }
  var symbolMap;
  var symbolWeakMap;
  function equals(obj1, obj2) {
    if (obj1 == null) {
      return obj2 == null;
    }
    if (obj2 == null) {
      return false;
    }
    if (typeof obj1 === 'object' && typeof obj1.equals === 'function') {
      return obj1.equals(obj2);
    }
    if (obj1 !== obj1) {
      return obj2 !== obj2;
    }
    if (typeof obj1 === 'number' && typeof obj2 === 'number') {
      var tmp;
      if (obj1 === obj2) {
        var tmp_0;
        if (obj1 !== 0) {
          tmp_0 = true;
        } else {
          // Inline function 'kotlin.js.asDynamic' call
          var tmp_1 = 1 / obj1;
          // Inline function 'kotlin.js.asDynamic' call
          tmp_0 = tmp_1 === 1 / obj2;
        }
        tmp = tmp_0;
      } else {
        tmp = false;
      }
      return tmp;
    }
    return obj1 === obj2;
  }
  function unboxIntrinsic(x) {
    var message = 'Should be lowered';
    throw IllegalStateException_init_$Create$_0(toString_1(message));
  }
  function captureStack(instance, constructorFunction) {
    if (Error.captureStackTrace != null) {
      Error.captureStackTrace(instance, constructorFunction);
    } else {
      // Inline function 'kotlin.js.asDynamic' call
      instance.stack = (new Error()).stack;
    }
  }
  function protoOf(constructor) {
    return constructor.prototype;
  }
  function extendThrowable(this_, message, cause) {
    Error.call(this_);
    setPropertiesToThrowableInstance(this_, message, cause);
  }
  function setPropertiesToThrowableInstance(this_, message, cause) {
    var errorInfo = calculateErrorInfo(Object.getPrototypeOf(this_));
    if ((errorInfo & 1) === 0) {
      var tmp;
      if (message == null) {
        var tmp_0;
        if (!(message === null)) {
          var tmp1_elvis_lhs = cause == null ? null : cause.toString();
          tmp_0 = tmp1_elvis_lhs == null ? VOID : tmp1_elvis_lhs;
        } else {
          tmp_0 = VOID;
        }
        tmp = tmp_0;
      } else {
        tmp = message;
      }
      this_.message = tmp;
    }
    if ((errorInfo & 2) === 0) {
      this_.cause = cause;
    }
    this_.name = Object.getPrototypeOf(this_).constructor.name;
  }
  function ensureNotNull(v) {
    var tmp;
    if (v == null) {
      THROW_NPE();
    } else {
      tmp = v;
    }
    return tmp;
  }
  function THROW_NPE() {
    throw NullPointerException_init_$Create$();
  }
  function noWhenBranchMatchedException() {
    throw NoWhenBranchMatchedException_init_$Create$();
  }
  function THROW_CCE() {
    throw ClassCastException_init_$Create$();
  }
  function THROW_IAE(msg) {
    throw IllegalArgumentException_init_$Create$_0(msg);
  }
  function get_ZERO() {
    _init_properties_longJs_kt__elc2w5();
    return ZERO;
  }
  var ZERO;
  function get_ONE() {
    _init_properties_longJs_kt__elc2w5();
    return ONE;
  }
  var ONE;
  function get_NEG_ONE() {
    _init_properties_longJs_kt__elc2w5();
    return NEG_ONE;
  }
  var NEG_ONE;
  function get_MAX_VALUE() {
    _init_properties_longJs_kt__elc2w5();
    return MAX_VALUE;
  }
  var MAX_VALUE;
  function get_MIN_VALUE() {
    _init_properties_longJs_kt__elc2w5();
    return MIN_VALUE;
  }
  var MIN_VALUE;
  function get_TWO_PWR_24_() {
    _init_properties_longJs_kt__elc2w5();
    return TWO_PWR_24_;
  }
  var TWO_PWR_24_;
  function compare(_this__u8e3s4, other) {
    _init_properties_longJs_kt__elc2w5();
    if (equalsLong(_this__u8e3s4, other)) {
      return 0;
    }
    var thisNeg = isNegative(_this__u8e3s4);
    var otherNeg = isNegative(other);
    return thisNeg && !otherNeg ? -1 : !thisNeg && otherNeg ? 1 : isNegative(subtract(_this__u8e3s4, other)) ? -1 : 1;
  }
  function add(_this__u8e3s4, other) {
    _init_properties_longJs_kt__elc2w5();
    var a48 = _this__u8e3s4.high_1 >>> 16 | 0;
    var a32 = _this__u8e3s4.high_1 & 65535;
    var a16 = _this__u8e3s4.low_1 >>> 16 | 0;
    var a00 = _this__u8e3s4.low_1 & 65535;
    var b48 = other.high_1 >>> 16 | 0;
    var b32 = other.high_1 & 65535;
    var b16 = other.low_1 >>> 16 | 0;
    var b00 = other.low_1 & 65535;
    var c48 = 0;
    var c32 = 0;
    var c16 = 0;
    var c00 = 0;
    c00 = c00 + (a00 + b00 | 0) | 0;
    c16 = c16 + (c00 >>> 16 | 0) | 0;
    c00 = c00 & 65535;
    c16 = c16 + (a16 + b16 | 0) | 0;
    c32 = c32 + (c16 >>> 16 | 0) | 0;
    c16 = c16 & 65535;
    c32 = c32 + (a32 + b32 | 0) | 0;
    c48 = c48 + (c32 >>> 16 | 0) | 0;
    c32 = c32 & 65535;
    c48 = c48 + (a48 + b48 | 0) | 0;
    c48 = c48 & 65535;
    return new Long(c16 << 16 | c00, c48 << 16 | c32);
  }
  function subtract(_this__u8e3s4, other) {
    _init_properties_longJs_kt__elc2w5();
    return add(_this__u8e3s4, other.unaryMinus_6uz0qp_k$());
  }
  function multiply(_this__u8e3s4, other) {
    _init_properties_longJs_kt__elc2w5();
    if (isZero(_this__u8e3s4)) {
      return get_ZERO();
    } else if (isZero(other)) {
      return get_ZERO();
    }
    if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
      return isOdd(other) ? get_MIN_VALUE() : get_ZERO();
    } else if (equalsLong(other, get_MIN_VALUE())) {
      return isOdd(_this__u8e3s4) ? get_MIN_VALUE() : get_ZERO();
    }
    if (isNegative(_this__u8e3s4)) {
      var tmp;
      if (isNegative(other)) {
        tmp = multiply(negate(_this__u8e3s4), negate(other));
      } else {
        tmp = negate(multiply(negate(_this__u8e3s4), other));
      }
      return tmp;
    } else if (isNegative(other)) {
      return negate(multiply(_this__u8e3s4, negate(other)));
    }
    if (lessThan(_this__u8e3s4, get_TWO_PWR_24_()) && lessThan(other, get_TWO_PWR_24_())) {
      return fromNumber(toNumber(_this__u8e3s4) * toNumber(other));
    }
    var a48 = _this__u8e3s4.high_1 >>> 16 | 0;
    var a32 = _this__u8e3s4.high_1 & 65535;
    var a16 = _this__u8e3s4.low_1 >>> 16 | 0;
    var a00 = _this__u8e3s4.low_1 & 65535;
    var b48 = other.high_1 >>> 16 | 0;
    var b32 = other.high_1 & 65535;
    var b16 = other.low_1 >>> 16 | 0;
    var b00 = other.low_1 & 65535;
    var c48 = 0;
    var c32 = 0;
    var c16 = 0;
    var c00 = 0;
    c00 = c00 + imul(a00, b00) | 0;
    c16 = c16 + (c00 >>> 16 | 0) | 0;
    c00 = c00 & 65535;
    c16 = c16 + imul(a16, b00) | 0;
    c32 = c32 + (c16 >>> 16 | 0) | 0;
    c16 = c16 & 65535;
    c16 = c16 + imul(a00, b16) | 0;
    c32 = c32 + (c16 >>> 16 | 0) | 0;
    c16 = c16 & 65535;
    c32 = c32 + imul(a32, b00) | 0;
    c48 = c48 + (c32 >>> 16 | 0) | 0;
    c32 = c32 & 65535;
    c32 = c32 + imul(a16, b16) | 0;
    c48 = c48 + (c32 >>> 16 | 0) | 0;
    c32 = c32 & 65535;
    c32 = c32 + imul(a00, b32) | 0;
    c48 = c48 + (c32 >>> 16 | 0) | 0;
    c32 = c32 & 65535;
    c48 = c48 + (((imul(a48, b00) + imul(a32, b16) | 0) + imul(a16, b32) | 0) + imul(a00, b48) | 0) | 0;
    c48 = c48 & 65535;
    return new Long(c16 << 16 | c00, c48 << 16 | c32);
  }
  function divide(_this__u8e3s4, other) {
    _init_properties_longJs_kt__elc2w5();
    if (isZero(other)) {
      throw Exception_init_$Create$_0('division by zero');
    } else if (isZero(_this__u8e3s4)) {
      return get_ZERO();
    }
    if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
      if (equalsLong(other, get_ONE()) || equalsLong(other, get_NEG_ONE())) {
        return get_MIN_VALUE();
      } else if (equalsLong(other, get_MIN_VALUE())) {
        return get_ONE();
      } else {
        var halfThis = shiftRight(_this__u8e3s4, 1);
        var approx = shiftLeft(halfThis.div_c9tht9_k$(other), 1);
        if (equalsLong(approx, get_ZERO())) {
          return isNegative(other) ? get_ONE() : get_NEG_ONE();
        } else {
          var rem = subtract(_this__u8e3s4, multiply(other, approx));
          return add(approx, rem.div_c9tht9_k$(other));
        }
      }
    } else if (equalsLong(other, get_MIN_VALUE())) {
      return get_ZERO();
    }
    if (isNegative(_this__u8e3s4)) {
      var tmp;
      if (isNegative(other)) {
        tmp = negate(_this__u8e3s4).div_c9tht9_k$(negate(other));
      } else {
        tmp = negate(negate(_this__u8e3s4).div_c9tht9_k$(other));
      }
      return tmp;
    } else if (isNegative(other)) {
      return negate(_this__u8e3s4.div_c9tht9_k$(negate(other)));
    }
    var res = get_ZERO();
    var rem_0 = _this__u8e3s4;
    while (greaterThanOrEqual(rem_0, other)) {
      var approxDouble = toNumber(rem_0) / toNumber(other);
      var approx2 = Math.max(1.0, Math.floor(approxDouble));
      var log2 = Math.ceil(Math.log(approx2) / Math.LN2);
      var delta = log2 <= 48 ? 1.0 : Math.pow(2.0, log2 - 48);
      var approxRes = fromNumber(approx2);
      var approxRem = multiply(approxRes, other);
      while (isNegative(approxRem) || greaterThan(approxRem, rem_0)) {
        approx2 = approx2 - delta;
        approxRes = fromNumber(approx2);
        approxRem = multiply(approxRes, other);
      }
      if (isZero(approxRes)) {
        approxRes = get_ONE();
      }
      res = add(res, approxRes);
      rem_0 = subtract(rem_0, approxRem);
    }
    return res;
  }
  function shiftLeft(_this__u8e3s4, numBits) {
    _init_properties_longJs_kt__elc2w5();
    var numBits_0 = numBits & 63;
    if (numBits_0 === 0) {
      return _this__u8e3s4;
    } else {
      if (numBits_0 < 32) {
        return new Long(_this__u8e3s4.low_1 << numBits_0, _this__u8e3s4.high_1 << numBits_0 | (_this__u8e3s4.low_1 >>> (32 - numBits_0 | 0) | 0));
      } else {
        return new Long(0, _this__u8e3s4.low_1 << (numBits_0 - 32 | 0));
      }
    }
  }
  function shiftRight(_this__u8e3s4, numBits) {
    _init_properties_longJs_kt__elc2w5();
    var numBits_0 = numBits & 63;
    if (numBits_0 === 0) {
      return _this__u8e3s4;
    } else {
      if (numBits_0 < 32) {
        return new Long(_this__u8e3s4.low_1 >>> numBits_0 | 0 | _this__u8e3s4.high_1 << (32 - numBits_0 | 0), _this__u8e3s4.high_1 >> numBits_0);
      } else {
        return new Long(_this__u8e3s4.high_1 >> (numBits_0 - 32 | 0), _this__u8e3s4.high_1 >= 0 ? 0 : -1);
      }
    }
  }
  function toNumber(_this__u8e3s4) {
    _init_properties_longJs_kt__elc2w5();
    return _this__u8e3s4.high_1 * 4.294967296E9 + getLowBitsUnsigned(_this__u8e3s4);
  }
  function toStringImpl(_this__u8e3s4, radix) {
    _init_properties_longJs_kt__elc2w5();
    if (radix < 2 || 36 < radix) {
      throw Exception_init_$Create$_0('radix out of range: ' + radix);
    }
    if (isZero(_this__u8e3s4)) {
      return '0';
    }
    if (isNegative(_this__u8e3s4)) {
      if (equalsLong(_this__u8e3s4, get_MIN_VALUE())) {
        var radixLong = fromInt(radix);
        var div = _this__u8e3s4.div_c9tht9_k$(radixLong);
        var rem = subtract(multiply(div, radixLong), _this__u8e3s4).toInt_1tsl84_k$();
        var tmp = toStringImpl(div, radix);
        // Inline function 'kotlin.js.unsafeCast' call
        // Inline function 'kotlin.js.asDynamic' call
        return tmp + rem.toString(radix);
      } else {
        return '-' + toStringImpl(negate(_this__u8e3s4), radix);
      }
    }
    var digitsPerTime = radix === 2 ? 31 : radix <= 10 ? 9 : radix <= 21 ? 7 : radix <= 35 ? 6 : 5;
    var radixToPower = fromNumber(Math.pow(radix, digitsPerTime));
    var rem_0 = _this__u8e3s4;
    var result = '';
    while (true) {
      var remDiv = rem_0.div_c9tht9_k$(radixToPower);
      var intval = subtract(rem_0, multiply(remDiv, radixToPower)).toInt_1tsl84_k$();
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      var digits = intval.toString(radix);
      rem_0 = remDiv;
      if (isZero(rem_0)) {
        return digits + result;
      } else {
        while (digits.length < digitsPerTime) {
          digits = '0' + digits;
        }
        result = digits + result;
      }
    }
  }
  function equalsLong(_this__u8e3s4, other) {
    _init_properties_longJs_kt__elc2w5();
    return _this__u8e3s4.high_1 === other.high_1 && _this__u8e3s4.low_1 === other.low_1;
  }
  function hashCode_0(l) {
    _init_properties_longJs_kt__elc2w5();
    return l.low_1 ^ l.high_1;
  }
  function fromInt(value) {
    _init_properties_longJs_kt__elc2w5();
    return new Long(value, value < 0 ? -1 : 0);
  }
  function isNegative(_this__u8e3s4) {
    _init_properties_longJs_kt__elc2w5();
    return _this__u8e3s4.high_1 < 0;
  }
  function isZero(_this__u8e3s4) {
    _init_properties_longJs_kt__elc2w5();
    return _this__u8e3s4.high_1 === 0 && _this__u8e3s4.low_1 === 0;
  }
  function isOdd(_this__u8e3s4) {
    _init_properties_longJs_kt__elc2w5();
    return (_this__u8e3s4.low_1 & 1) === 1;
  }
  function negate(_this__u8e3s4) {
    _init_properties_longJs_kt__elc2w5();
    return _this__u8e3s4.unaryMinus_6uz0qp_k$();
  }
  function lessThan(_this__u8e3s4, other) {
    _init_properties_longJs_kt__elc2w5();
    return compare(_this__u8e3s4, other) < 0;
  }
  function fromNumber(value) {
    _init_properties_longJs_kt__elc2w5();
    if (isNaN_0(value)) {
      return get_ZERO();
    } else if (value <= -9.223372036854776E18) {
      return get_MIN_VALUE();
    } else if (value + 1 >= 9.223372036854776E18) {
      return get_MAX_VALUE();
    } else if (value < 0) {
      return negate(fromNumber(-value));
    } else {
      var twoPwr32 = 4.294967296E9;
      // Inline function 'kotlin.js.jsBitwiseOr' call
      var tmp = value % twoPwr32 | 0;
      // Inline function 'kotlin.js.jsBitwiseOr' call
      var tmp$ret$1 = value / twoPwr32 | 0;
      return new Long(tmp, tmp$ret$1);
    }
  }
  function greaterThan(_this__u8e3s4, other) {
    _init_properties_longJs_kt__elc2w5();
    return compare(_this__u8e3s4, other) > 0;
  }
  function greaterThanOrEqual(_this__u8e3s4, other) {
    _init_properties_longJs_kt__elc2w5();
    return compare(_this__u8e3s4, other) >= 0;
  }
  function getLowBitsUnsigned(_this__u8e3s4) {
    _init_properties_longJs_kt__elc2w5();
    return _this__u8e3s4.low_1 >= 0 ? _this__u8e3s4.low_1 : 4.294967296E9 + _this__u8e3s4.low_1;
  }
  var properties_initialized_longJs_kt_4syf89;
  function _init_properties_longJs_kt__elc2w5() {
    if (!properties_initialized_longJs_kt_4syf89) {
      properties_initialized_longJs_kt_4syf89 = true;
      ZERO = fromInt(0);
      ONE = fromInt(1);
      NEG_ONE = fromInt(-1);
      MAX_VALUE = new Long(-1, 2147483647);
      MIN_VALUE = new Long(0, -2147483648);
      TWO_PWR_24_ = fromInt(16777216);
    }
  }
  function createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity) {
    var undef = VOID;
    var iid = kind === 'interface' ? generateInterfaceId() : VOID;
    return {kind: kind, simpleName: name, associatedObjectKey: associatedObjectKey, associatedObjects: associatedObjects, suspendArity: suspendArity, $kClass$: undef, defaultConstructor: defaultConstructor, iid: iid};
  }
  function generateInterfaceId() {
    if (globalInterfaceId === VOID) {
      globalInterfaceId = 0;
    }
    // Inline function 'kotlin.js.unsafeCast' call
    globalInterfaceId = globalInterfaceId + 1 | 0;
    // Inline function 'kotlin.js.unsafeCast' call
    return globalInterfaceId;
  }
  var globalInterfaceId;
  function initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
    if (!(parent == null)) {
      ctor.prototype = Object.create(parent.prototype);
      ctor.prototype.constructor = ctor;
    }
    var metadata = createMetadata(kind, name, defaultConstructor, associatedObjectKey, associatedObjects, suspendArity);
    ctor.$metadata$ = metadata;
    if (!(interfaces == null)) {
      var receiver = !equals(metadata.iid, VOID) ? ctor : ctor.prototype;
      receiver.$imask$ = implement(interfaces);
    }
  }
  function initMetadataForClass(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
    var kind = 'class';
    initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
  }
  function initMetadataForObject(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
    var kind = 'object';
    initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
  }
  function initMetadataForInterface(ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects) {
    var kind = 'interface';
    initMetadataFor(kind, ctor, name, defaultConstructor, parent, interfaces, suspendArity, associatedObjectKey, associatedObjects);
  }
  function initMetadataForLambda(ctor, parent, interfaces, suspendArity) {
    initMetadataForClass(ctor, 'Lambda', VOID, parent, interfaces, suspendArity, VOID, VOID);
  }
  function initMetadataForCoroutine(ctor, parent, interfaces, suspendArity) {
    initMetadataForClass(ctor, 'Coroutine', VOID, parent, interfaces, suspendArity, VOID, VOID);
  }
  function initMetadataForFunctionReference(ctor, parent, interfaces, suspendArity) {
    initMetadataForClass(ctor, 'FunctionReference', VOID, parent, interfaces, suspendArity, VOID, VOID);
  }
  function initMetadataForCompanion(ctor, parent, interfaces, suspendArity) {
    initMetadataForObject(ctor, 'Companion', VOID, parent, interfaces, suspendArity, VOID, VOID);
  }
  function numberToInt(a) {
    var tmp;
    if (a instanceof Long) {
      tmp = a.toInt_1tsl84_k$();
    } else {
      tmp = doubleToInt(a);
    }
    return tmp;
  }
  function doubleToInt(a) {
    var tmp;
    if (a > 2147483647) {
      tmp = 2147483647;
    } else if (a < -2147483648) {
      tmp = -2147483648;
    } else {
      // Inline function 'kotlin.js.jsBitwiseOr' call
      tmp = a | 0;
    }
    return tmp;
  }
  function toShort(a) {
    // Inline function 'kotlin.js.unsafeCast' call
    return a << 16 >> 16;
  }
  function numberToChar(a) {
    // Inline function 'kotlin.toUShort' call
    var this_0 = numberToInt(a);
    var tmp$ret$0 = _UShort___init__impl__jigrne(toShort(this_0));
    return _Char___init__impl__6a9atx_0(tmp$ret$0);
  }
  function numberRangeToNumber(start, endInclusive) {
    return new IntRange(start, endInclusive);
  }
  function isArrayish(o) {
    return isJsArray(o) || isView(o);
  }
  function isJsArray(obj) {
    // Inline function 'kotlin.js.unsafeCast' call
    return Array.isArray(obj);
  }
  function isInterface(obj, iface) {
    return isInterfaceImpl(obj, iface.$metadata$.iid);
  }
  function isInterfaceImpl(obj, iface) {
    // Inline function 'kotlin.js.unsafeCast' call
    var tmp0_elvis_lhs = obj.$imask$;
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return false;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var mask = tmp;
    return isBitSet(mask, iface);
  }
  function isArray(obj) {
    var tmp;
    if (isJsArray(obj)) {
      // Inline function 'kotlin.js.asDynamic' call
      tmp = !obj.$type$;
    } else {
      tmp = false;
    }
    return tmp;
  }
  function isNumber(a) {
    var tmp;
    if (typeof a === 'number') {
      tmp = true;
    } else {
      tmp = a instanceof Long;
    }
    return tmp;
  }
  function isComparable(value) {
    var type = typeof value;
    return type === 'string' || type === 'boolean' || isNumber(value) || isInterface(value, Comparable);
  }
  function isCharSequence(value) {
    return typeof value === 'string' || isInterface(value, CharSequence);
  }
  function calculateErrorInfo(proto) {
    var tmp0_safe_receiver = proto.constructor;
    var metadata = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.$metadata$;
    var tmp2_safe_receiver = metadata == null ? null : metadata.errorInfo;
    if (tmp2_safe_receiver == null)
      null;
    else {
      // Inline function 'kotlin.let' call
      // Inline function 'kotlin.contracts.contract' call
      return tmp2_safe_receiver;
    }
    var result = 0;
    if (hasProp(proto, 'message'))
      result = result | 1;
    if (hasProp(proto, 'cause'))
      result = result | 2;
    if (!(result === 3)) {
      var parentProto = getPrototypeOf(proto);
      if (parentProto != Error.prototype) {
        result = result | calculateErrorInfo(parentProto);
      }
    }
    if (!(metadata == null)) {
      metadata.errorInfo = result;
    }
    return result;
  }
  function hasProp(proto, propName) {
    return proto.hasOwnProperty(propName);
  }
  function getPrototypeOf(obj) {
    return Object.getPrototypeOf(obj);
  }
  function get_VOID() {
    _init_properties_void_kt__3zg9as();
    return VOID;
  }
  var VOID;
  var properties_initialized_void_kt_e4ret2;
  function _init_properties_void_kt__3zg9as() {
    if (!properties_initialized_void_kt_e4ret2) {
      properties_initialized_void_kt_e4ret2 = true;
      VOID = void 0;
    }
  }
  function fill(_this__u8e3s4, element, fromIndex, toIndex) {
    fromIndex = fromIndex === VOID ? 0 : fromIndex;
    toIndex = toIndex === VOID ? _this__u8e3s4.length : toIndex;
    Companion_instance_3.checkRangeIndexes_mmy49x_k$(fromIndex, toIndex, _this__u8e3s4.length);
    // Inline function 'kotlin.js.nativeFill' call
    // Inline function 'kotlin.js.asDynamic' call
    _this__u8e3s4.fill(element, fromIndex, toIndex);
  }
  function asList(_this__u8e3s4) {
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    return new ArrayList(_this__u8e3s4);
  }
  function sortWith(_this__u8e3s4, comparator) {
    if (_this__u8e3s4.length > 1) {
      sortArrayWith(_this__u8e3s4, comparator);
    }
  }
  function copyOf(_this__u8e3s4, newSize) {
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.contracts.contract' call
    if (!(newSize >= 0)) {
      // Inline function 'kotlin.collections.copyOf.<anonymous>' call
      var message = 'Invalid new array size: ' + newSize + '.';
      throw IllegalArgumentException_init_$Create$_0(toString_1(message));
    }
    return fillFrom(_this__u8e3s4, new Int32Array(newSize));
  }
  function copyOf_0(_this__u8e3s4, newSize) {
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.contracts.contract' call
    if (!(newSize >= 0)) {
      // Inline function 'kotlin.collections.copyOf.<anonymous>' call
      var message = 'Invalid new array size: ' + newSize + '.';
      throw IllegalArgumentException_init_$Create$_0(toString_1(message));
    }
    return arrayCopyResize(_this__u8e3s4, newSize, null);
  }
  function digitToIntImpl(_this__u8e3s4) {
    // Inline function 'kotlin.code' call
    var ch = Char__toInt_impl_vasixd(_this__u8e3s4);
    var index = binarySearchRange(Digit_getInstance().rangeStart_1, ch);
    var diff = ch - Digit_getInstance().rangeStart_1[index] | 0;
    return diff < 10 ? diff : -1;
  }
  function binarySearchRange(array, needle) {
    var bottom = 0;
    var top = array.length - 1 | 0;
    var middle = -1;
    var value = 0;
    while (bottom <= top) {
      middle = (bottom + top | 0) / 2 | 0;
      value = array[middle];
      if (needle > value)
        bottom = middle + 1 | 0;
      else if (needle === value)
        return middle;
      else
        top = middle - 1 | 0;
    }
    return middle - (needle < value ? 1 : 0) | 0;
  }
  function Digit() {
    Digit_instance = this;
    var tmp = this;
    // Inline function 'kotlin.intArrayOf' call
    tmp.rangeStart_1 = new Int32Array([48, 1632, 1776, 1984, 2406, 2534, 2662, 2790, 2918, 3046, 3174, 3302, 3430, 3558, 3664, 3792, 3872, 4160, 4240, 6112, 6160, 6470, 6608, 6784, 6800, 6992, 7088, 7232, 7248, 42528, 43216, 43264, 43472, 43504, 43600, 44016, 65296]);
  }
  var Digit_instance;
  function Digit_getInstance() {
    if (Digit_instance == null)
      new Digit();
    return Digit_instance;
  }
  function Comparator() {
  }
  function isNaN_0(_this__u8e3s4) {
    return !(_this__u8e3s4 === _this__u8e3s4);
  }
  function takeHighestOneBit(_this__u8e3s4) {
    var tmp;
    if (_this__u8e3s4 === 0) {
      tmp = 0;
    } else {
      // Inline function 'kotlin.countLeadingZeroBits' call
      tmp = 1 << (31 - clz32(_this__u8e3s4) | 0);
    }
    return tmp;
  }
  function collectionToArray(collection) {
    return collectionToArrayCommonImpl(collection);
  }
  function listOf(element) {
    return arrayListOf([element]);
  }
  function sortWith_0(_this__u8e3s4, comparator) {
    collectionsSort(_this__u8e3s4, comparator);
  }
  function checkIndexOverflow(index) {
    if (index < 0) {
      throwIndexOverflow();
    }
    return index;
  }
  function checkCountOverflow(count) {
    if (count < 0) {
      throwCountOverflow();
    }
    return count;
  }
  function copyToArray(collection) {
    var tmp;
    // Inline function 'kotlin.js.asDynamic' call
    if (collection.toArray !== undefined) {
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      tmp = collection.toArray();
    } else {
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      tmp = collectionToArray(collection);
    }
    return tmp;
  }
  function collectionsSort(list, comparator) {
    if (list.get_size_woubt6_k$() <= 1)
      return Unit_instance;
    var array = copyToArray(list);
    sortArrayWith(array, comparator);
    var inductionVariable = 0;
    var last = array.length;
    if (inductionVariable < last)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        list.set_82063s_k$(i, array[i]);
      }
       while (inductionVariable < last);
  }
  function AbstractMutableCollection() {
    AbstractCollection.call(this);
  }
  protoOf(AbstractMutableCollection).addAll_h3ej1q_k$ = function (elements) {
    this.checkIsMutable_jn1ih0_k$();
    var modified = false;
    var tmp0_iterator = elements.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var element = tmp0_iterator.next_20eer_k$();
      if (this.add_utx5q5_k$(element))
        modified = true;
    }
    return modified;
  };
  protoOf(AbstractMutableCollection).toJSON = function () {
    return this.toArray();
  };
  protoOf(AbstractMutableCollection).checkIsMutable_jn1ih0_k$ = function () {
  };
  function IteratorImpl($outer) {
    this.$this_1 = $outer;
    this.index_1 = 0;
    this.last_1 = -1;
  }
  protoOf(IteratorImpl).hasNext_bitz1p_k$ = function () {
    return this.index_1 < this.$this_1.get_size_woubt6_k$();
  };
  protoOf(IteratorImpl).next_20eer_k$ = function () {
    if (!this.hasNext_bitz1p_k$())
      throw NoSuchElementException_init_$Create$();
    var tmp = this;
    var tmp1 = this.index_1;
    this.index_1 = tmp1 + 1 | 0;
    tmp.last_1 = tmp1;
    return this.$this_1.get_c1px32_k$(this.last_1);
  };
  protoOf(IteratorImpl).remove_ldkf9o_k$ = function () {
    // Inline function 'kotlin.check' call
    // Inline function 'kotlin.contracts.contract' call
    if (!!(this.last_1 === -1)) {
      // Inline function 'kotlin.collections.IteratorImpl.remove.<anonymous>' call
      var message = 'Call next() or previous() before removing element from the iterator.';
      throw IllegalStateException_init_$Create$_0(toString_1(message));
    }
    this.$this_1.removeAt_6niowx_k$(this.last_1);
    this.index_1 = this.last_1;
    this.last_1 = -1;
  };
  function ListIteratorImpl($outer, index) {
    this.$this_2 = $outer;
    IteratorImpl.call(this, $outer);
    Companion_instance_3.checkPositionIndex_w4k0on_k$(index, this.$this_2.get_size_woubt6_k$());
    this.index_1 = index;
  }
  function AbstractMutableList() {
    AbstractMutableCollection.call(this);
    this.modCount_1 = 0;
  }
  protoOf(AbstractMutableList).add_utx5q5_k$ = function (element) {
    this.checkIsMutable_jn1ih0_k$();
    this.add_dl6gt3_k$(this.get_size_woubt6_k$(), element);
    return true;
  };
  protoOf(AbstractMutableList).clear_j9egeb_k$ = function () {
    this.checkIsMutable_jn1ih0_k$();
    this.removeRange_sm1kzt_k$(0, this.get_size_woubt6_k$());
  };
  protoOf(AbstractMutableList).iterator_jk1svi_k$ = function () {
    return new IteratorImpl(this);
  };
  protoOf(AbstractMutableList).contains_aljjnj_k$ = function (element) {
    return this.indexOf_si1fv9_k$(element) >= 0;
  };
  protoOf(AbstractMutableList).indexOf_si1fv9_k$ = function (element) {
    var tmp$ret$1;
    $l$block: {
      // Inline function 'kotlin.collections.indexOfFirst' call
      var index = 0;
      var tmp0_iterator = this.iterator_jk1svi_k$();
      while (tmp0_iterator.hasNext_bitz1p_k$()) {
        var item = tmp0_iterator.next_20eer_k$();
        // Inline function 'kotlin.collections.AbstractMutableList.indexOf.<anonymous>' call
        if (equals(item, element)) {
          tmp$ret$1 = index;
          break $l$block;
        }
        index = index + 1 | 0;
      }
      tmp$ret$1 = -1;
    }
    return tmp$ret$1;
  };
  protoOf(AbstractMutableList).listIterator_70e65o_k$ = function (index) {
    return new ListIteratorImpl(this, index);
  };
  protoOf(AbstractMutableList).removeRange_sm1kzt_k$ = function (fromIndex, toIndex) {
    var iterator = this.listIterator_70e65o_k$(fromIndex);
    // Inline function 'kotlin.repeat' call
    var times = toIndex - fromIndex | 0;
    // Inline function 'kotlin.contracts.contract' call
    var inductionVariable = 0;
    if (inductionVariable < times)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        // Inline function 'kotlin.collections.AbstractMutableList.removeRange.<anonymous>' call
        iterator.next_20eer_k$();
        iterator.remove_ldkf9o_k$();
      }
       while (inductionVariable < times);
  };
  protoOf(AbstractMutableList).equals = function (other) {
    if (other === this)
      return true;
    if (!(!(other == null) ? isInterface(other, KtList) : false))
      return false;
    return Companion_instance_3.orderedEquals_jt170c_k$(this, other);
  };
  protoOf(AbstractMutableList).hashCode = function () {
    return Companion_instance_3.orderedHashCode_srkix_k$(this);
  };
  function AbstractMutableMap() {
    AbstractMap.call(this);
    this.keysView_1 = null;
    this.valuesView_1 = null;
  }
  protoOf(AbstractMutableMap).remove_gppy8k_k$ = function (key) {
    this.checkIsMutable_jn1ih0_k$();
    var iter = this.get_entries_p20ztl_k$().iterator_jk1svi_k$();
    while (iter.hasNext_bitz1p_k$()) {
      var entry = iter.next_20eer_k$();
      var k = entry.get_key_18j28a_k$();
      if (equals(key, k)) {
        var value = entry.get_value_j01efc_k$();
        iter.remove_ldkf9o_k$();
        return value;
      }
    }
    return null;
  };
  protoOf(AbstractMutableMap).checkIsMutable_jn1ih0_k$ = function () {
  };
  function AbstractMutableSet() {
    AbstractMutableCollection.call(this);
  }
  protoOf(AbstractMutableSet).equals = function (other) {
    if (other === this)
      return true;
    if (!(!(other == null) ? isInterface(other, KtSet) : false))
      return false;
    return Companion_instance_5.setEquals_mjzluv_k$(this, other);
  };
  protoOf(AbstractMutableSet).hashCode = function () {
    return Companion_instance_5.unorderedHashCode_8c2ypq_k$(this);
  };
  function arrayOfUninitializedElements(capacity) {
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.contracts.contract' call
    if (!(capacity >= 0)) {
      // Inline function 'kotlin.collections.arrayOfUninitializedElements.<anonymous>' call
      var message = 'capacity must be non-negative.';
      throw IllegalArgumentException_init_$Create$_0(toString_1(message));
    }
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.arrayOfNulls' call
    // Inline function 'kotlin.js.asDynamic' call
    return fillArrayVal(Array(capacity), null);
  }
  function resetRange(_this__u8e3s4, fromIndex, toIndex) {
    // Inline function 'kotlin.js.nativeFill' call
    // Inline function 'kotlin.js.asDynamic' call
    _this__u8e3s4.fill(null, fromIndex, toIndex);
  }
  function copyOfUninitializedElements(_this__u8e3s4, newSize) {
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    return copyOf_0(_this__u8e3s4, newSize);
  }
  function resetAt(_this__u8e3s4, index) {
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    _this__u8e3s4[index] = null;
  }
  function Companion_1() {
    Companion_instance_1 = this;
    var tmp = this;
    // Inline function 'kotlin.also' call
    var this_0 = ArrayList_init_$Create$_0(0);
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'kotlin.collections.Companion.Empty.<anonymous>' call
    this_0.isReadOnly_1 = true;
    tmp.Empty_1 = this_0;
  }
  var Companion_instance_1;
  function Companion_getInstance_1() {
    if (Companion_instance_1 == null)
      new Companion_1();
    return Companion_instance_1;
  }
  function ArrayList_init_$Init$($this) {
    // Inline function 'kotlin.emptyArray' call
    var tmp$ret$0 = [];
    ArrayList.call($this, tmp$ret$0);
    return $this;
  }
  function ArrayList_init_$Create$() {
    return ArrayList_init_$Init$(objectCreate(protoOf(ArrayList)));
  }
  function ArrayList_init_$Init$_0(initialCapacity, $this) {
    // Inline function 'kotlin.emptyArray' call
    var tmp$ret$0 = [];
    ArrayList.call($this, tmp$ret$0);
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.contracts.contract' call
    if (!(initialCapacity >= 0)) {
      // Inline function 'kotlin.collections.ArrayList.<init>.<anonymous>' call
      var message = 'Negative initial capacity: ' + initialCapacity;
      throw IllegalArgumentException_init_$Create$_0(toString_1(message));
    }
    return $this;
  }
  function ArrayList_init_$Create$_0(initialCapacity) {
    return ArrayList_init_$Init$_0(initialCapacity, objectCreate(protoOf(ArrayList)));
  }
  function ArrayList_init_$Init$_1(elements, $this) {
    // Inline function 'kotlin.collections.toTypedArray' call
    var tmp$ret$0 = copyToArray(elements);
    ArrayList.call($this, tmp$ret$0);
    return $this;
  }
  function ArrayList_init_$Create$_1(elements) {
    return ArrayList_init_$Init$_1(elements, objectCreate(protoOf(ArrayList)));
  }
  function increaseLength($this, amount) {
    var previous = $this.get_size_woubt6_k$();
    // Inline function 'kotlin.js.asDynamic' call
    $this.array_1.length = $this.get_size_woubt6_k$() + amount | 0;
    return previous;
  }
  function rangeCheck($this, index) {
    // Inline function 'kotlin.apply' call
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'kotlin.collections.ArrayList.rangeCheck.<anonymous>' call
    Companion_instance_3.checkElementIndex_s0yg86_k$(index, $this.get_size_woubt6_k$());
    return index;
  }
  function insertionRangeCheck($this, index) {
    // Inline function 'kotlin.apply' call
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'kotlin.collections.ArrayList.insertionRangeCheck.<anonymous>' call
    Companion_instance_3.checkPositionIndex_w4k0on_k$(index, $this.get_size_woubt6_k$());
    return index;
  }
  function ArrayList(array) {
    Companion_getInstance_1();
    AbstractMutableList.call(this);
    this.array_1 = array;
    this.isReadOnly_1 = false;
  }
  protoOf(ArrayList).build_nmwvly_k$ = function () {
    this.checkIsMutable_jn1ih0_k$();
    this.isReadOnly_1 = true;
    return this.get_size_woubt6_k$() > 0 ? this : Companion_getInstance_1().Empty_1;
  };
  protoOf(ArrayList).get_size_woubt6_k$ = function () {
    return this.array_1.length;
  };
  protoOf(ArrayList).get_c1px32_k$ = function (index) {
    var tmp = this.array_1[rangeCheck(this, index)];
    return (tmp == null ? true : !(tmp == null)) ? tmp : THROW_CCE();
  };
  protoOf(ArrayList).set_82063s_k$ = function (index, element) {
    this.checkIsMutable_jn1ih0_k$();
    rangeCheck(this, index);
    // Inline function 'kotlin.apply' call
    var this_0 = this.array_1[index];
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'kotlin.collections.ArrayList.set.<anonymous>' call
    this.array_1[index] = element;
    var tmp = this_0;
    return (tmp == null ? true : !(tmp == null)) ? tmp : THROW_CCE();
  };
  protoOf(ArrayList).add_utx5q5_k$ = function (element) {
    this.checkIsMutable_jn1ih0_k$();
    // Inline function 'kotlin.js.asDynamic' call
    this.array_1.push(element);
    this.modCount_1 = this.modCount_1 + 1 | 0;
    return true;
  };
  protoOf(ArrayList).add_dl6gt3_k$ = function (index, element) {
    this.checkIsMutable_jn1ih0_k$();
    // Inline function 'kotlin.js.asDynamic' call
    this.array_1.splice(insertionRangeCheck(this, index), 0, element);
    this.modCount_1 = this.modCount_1 + 1 | 0;
  };
  protoOf(ArrayList).addAll_h3ej1q_k$ = function (elements) {
    this.checkIsMutable_jn1ih0_k$();
    if (elements.isEmpty_y1axqb_k$())
      return false;
    var offset = increaseLength(this, elements.get_size_woubt6_k$());
    // Inline function 'kotlin.collections.forEachIndexed' call
    var index = 0;
    var tmp0_iterator = elements.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var item = tmp0_iterator.next_20eer_k$();
      // Inline function 'kotlin.collections.ArrayList.addAll.<anonymous>' call
      var tmp1 = index;
      index = tmp1 + 1 | 0;
      var index_0 = checkIndexOverflow(tmp1);
      this.array_1[offset + index_0 | 0] = item;
    }
    this.modCount_1 = this.modCount_1 + 1 | 0;
    return true;
  };
  protoOf(ArrayList).removeAt_6niowx_k$ = function (index) {
    this.checkIsMutable_jn1ih0_k$();
    rangeCheck(this, index);
    this.modCount_1 = this.modCount_1 + 1 | 0;
    var tmp;
    if (index === get_lastIndex_0(this)) {
      // Inline function 'kotlin.js.asDynamic' call
      tmp = this.array_1.pop();
    } else {
      // Inline function 'kotlin.js.asDynamic' call
      tmp = this.array_1.splice(index, 1)[0];
    }
    return tmp;
  };
  protoOf(ArrayList).removeRange_sm1kzt_k$ = function (fromIndex, toIndex) {
    this.checkIsMutable_jn1ih0_k$();
    this.modCount_1 = this.modCount_1 + 1 | 0;
    // Inline function 'kotlin.js.asDynamic' call
    this.array_1.splice(fromIndex, toIndex - fromIndex | 0);
  };
  protoOf(ArrayList).clear_j9egeb_k$ = function () {
    this.checkIsMutable_jn1ih0_k$();
    var tmp = this;
    // Inline function 'kotlin.emptyArray' call
    tmp.array_1 = [];
    this.modCount_1 = this.modCount_1 + 1 | 0;
  };
  protoOf(ArrayList).indexOf_si1fv9_k$ = function (element) {
    return indexOf(this.array_1, element);
  };
  protoOf(ArrayList).toString = function () {
    return arrayToString(this.array_1);
  };
  protoOf(ArrayList).toArray_jjyjqa_k$ = function () {
    return [].slice.call(this.array_1);
  };
  protoOf(ArrayList).toArray = function () {
    return this.toArray_jjyjqa_k$();
  };
  protoOf(ArrayList).checkIsMutable_jn1ih0_k$ = function () {
    if (this.isReadOnly_1)
      throw UnsupportedOperationException_init_$Create$();
  };
  var _stableSortingIsSupported;
  function sortArrayWith(array, comparator) {
    if (getStableSortingIsSupported()) {
      var comparison = sortArrayWith$lambda(comparator);
      // Inline function 'kotlin.js.asDynamic' call
      array.sort(comparison);
    } else {
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      mergeSort(array, 0, get_lastIndex(array), comparator);
    }
  }
  function getStableSortingIsSupported() {
    var tmp0_safe_receiver = _stableSortingIsSupported;
    if (tmp0_safe_receiver == null)
      null;
    else {
      // Inline function 'kotlin.let' call
      // Inline function 'kotlin.contracts.contract' call
      return tmp0_safe_receiver;
    }
    _stableSortingIsSupported = false;
    // Inline function 'kotlin.js.unsafeCast' call
    var array = [];
    var inductionVariable = 0;
    if (inductionVariable < 600)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        // Inline function 'kotlin.js.asDynamic' call
        array.push(index);
      }
       while (inductionVariable < 600);
    var comparison = getStableSortingIsSupported$lambda;
    // Inline function 'kotlin.js.asDynamic' call
    array.sort(comparison);
    var inductionVariable_0 = 1;
    var last = array.length;
    if (inductionVariable_0 < last)
      do {
        var index_0 = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        var a = array[index_0 - 1 | 0];
        var b = array[index_0];
        if ((a & 3) === (b & 3) && a >= b)
          return false;
      }
       while (inductionVariable_0 < last);
    _stableSortingIsSupported = true;
    return true;
  }
  function mergeSort(array, start, endInclusive, comparator) {
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.arrayOfNulls' call
    var size = array.length;
    // Inline function 'kotlin.js.asDynamic' call
    var buffer = fillArrayVal(Array(size), null);
    var result = mergeSort_0(array, buffer, start, endInclusive, comparator);
    if (!(result === array)) {
      var inductionVariable = start;
      if (inductionVariable <= endInclusive)
        do {
          var i = inductionVariable;
          inductionVariable = inductionVariable + 1 | 0;
          array[i] = result[i];
        }
         while (!(i === endInclusive));
    }
  }
  function mergeSort_0(array, buffer, start, end, comparator) {
    if (start === end) {
      return array;
    }
    var median = (start + end | 0) / 2 | 0;
    var left = mergeSort_0(array, buffer, start, median, comparator);
    var right = mergeSort_0(array, buffer, median + 1 | 0, end, comparator);
    var target = left === buffer ? array : buffer;
    var leftIndex = start;
    var rightIndex = median + 1 | 0;
    var inductionVariable = start;
    if (inductionVariable <= end)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        if (leftIndex <= median && rightIndex <= end) {
          var leftValue = left[leftIndex];
          var rightValue = right[rightIndex];
          if (comparator.compare(leftValue, rightValue) <= 0) {
            target[i] = leftValue;
            leftIndex = leftIndex + 1 | 0;
          } else {
            target[i] = rightValue;
            rightIndex = rightIndex + 1 | 0;
          }
        } else if (leftIndex <= median) {
          target[i] = left[leftIndex];
          leftIndex = leftIndex + 1 | 0;
        } else {
          target[i] = right[rightIndex];
          rightIndex = rightIndex + 1 | 0;
        }
      }
       while (!(i === end));
    return target;
  }
  function sortArrayWith$lambda($comparator) {
    return function (a, b) {
      return $comparator.compare(a, b);
    };
  }
  function getStableSortingIsSupported$lambda(a, b) {
    return (a & 3) - (b & 3) | 0;
  }
  function HashMap_init_$Init$(internalMap, $this) {
    AbstractMutableMap.call($this);
    HashMap.call($this);
    $this.internalMap_1 = internalMap;
    return $this;
  }
  function HashMap_init_$Init$_0($this) {
    HashMap_init_$Init$(InternalHashMap_init_$Create$(), $this);
    return $this;
  }
  function HashMap_init_$Create$() {
    return HashMap_init_$Init$_0(objectCreate(protoOf(HashMap)));
  }
  protoOf(HashMap).containsKey_aw81wo_k$ = function (key) {
    return this.internalMap_1.contains_vbgn2f_k$(key);
  };
  protoOf(HashMap).get_entries_p20ztl_k$ = function () {
    var tmp0_elvis_lhs = this.entriesView_1;
    var tmp;
    if (tmp0_elvis_lhs == null) {
      // Inline function 'kotlin.also' call
      var this_0 = new HashMapEntrySet(this.internalMap_1);
      // Inline function 'kotlin.contracts.contract' call
      // Inline function 'kotlin.collections.HashMap.<get-entries>.<anonymous>' call
      this.entriesView_1 = this_0;
      tmp = this_0;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    return tmp;
  };
  protoOf(HashMap).get_wei43m_k$ = function (key) {
    return this.internalMap_1.get_wei43m_k$(key);
  };
  protoOf(HashMap).put_4fpzoq_k$ = function (key, value) {
    return this.internalMap_1.put_4fpzoq_k$(key, value);
  };
  protoOf(HashMap).remove_gppy8k_k$ = function (key) {
    return this.internalMap_1.remove_gppy8k_k$(key);
  };
  protoOf(HashMap).get_size_woubt6_k$ = function () {
    return this.internalMap_1.get_size_woubt6_k$();
  };
  function HashMap() {
    this.entriesView_1 = null;
  }
  function HashMapEntrySet(backing) {
    HashMapEntrySetBase.call(this, backing);
  }
  protoOf(HashMapEntrySet).iterator_jk1svi_k$ = function () {
    return this.backing_1.entriesIterator_or017i_k$();
  };
  function HashMapEntrySetBase(backing) {
    AbstractMutableSet.call(this);
    this.backing_1 = backing;
  }
  protoOf(HashMapEntrySetBase).get_size_woubt6_k$ = function () {
    return this.backing_1.get_size_woubt6_k$();
  };
  protoOf(HashMapEntrySetBase).isEmpty_y1axqb_k$ = function () {
    return this.backing_1.get_size_woubt6_k$() === 0;
  };
  protoOf(HashMapEntrySetBase).contains_pftbw2_k$ = function (element) {
    return this.backing_1.containsEntry_jg6xfi_k$(element);
  };
  protoOf(HashMapEntrySetBase).contains_aljjnj_k$ = function (element) {
    if (!(!(element == null) ? isInterface(element, Entry) : false))
      return false;
    return this.contains_pftbw2_k$((!(element == null) ? isInterface(element, Entry) : false) ? element : THROW_CCE());
  };
  protoOf(HashMapEntrySetBase).add_k8z7xs_k$ = function (element) {
    throw UnsupportedOperationException_init_$Create$();
  };
  protoOf(HashMapEntrySetBase).add_utx5q5_k$ = function (element) {
    return this.add_k8z7xs_k$((!(element == null) ? isInterface(element, Entry) : false) ? element : THROW_CCE());
  };
  protoOf(HashMapEntrySetBase).addAll_h3ej1q_k$ = function (elements) {
    throw UnsupportedOperationException_init_$Create$();
  };
  protoOf(HashMapEntrySetBase).containsAll_bwkf3g_k$ = function (elements) {
    return this.backing_1.containsAllEntries_m9iqdx_k$(elements);
  };
  protoOf(HashMapEntrySetBase).checkIsMutable_jn1ih0_k$ = function () {
    return this.backing_1.checkIsMutable_h5js84_k$();
  };
  function computeHashSize($this, capacity) {
    return takeHighestOneBit(imul(coerceAtLeast(capacity, 1), 3));
  }
  function computeShift($this, hashSize) {
    // Inline function 'kotlin.countLeadingZeroBits' call
    return clz32(hashSize) + 1 | 0;
  }
  function InternalHashMap_init_$Init$($this) {
    InternalHashMap_init_$Init$_0(8, $this);
    return $this;
  }
  function InternalHashMap_init_$Create$() {
    return InternalHashMap_init_$Init$(objectCreate(protoOf(InternalHashMap)));
  }
  function InternalHashMap_init_$Init$_0(initialCapacity, $this) {
    InternalHashMap.call($this, arrayOfUninitializedElements(initialCapacity), null, new Int32Array(initialCapacity), new Int32Array(computeHashSize(Companion_instance_2, initialCapacity)), 2, 0);
    return $this;
  }
  function _get_capacity__a9k9f3($this) {
    return $this.keysArray_1.length;
  }
  function _get_hashSize__tftcho($this) {
    return $this.hashArray_1.length;
  }
  function registerModification($this) {
    $this.modCount_1 = $this.modCount_1 + 1 | 0;
  }
  function ensureExtraCapacity($this, n) {
    if (shouldCompact($this, n)) {
      compact($this, true);
    } else {
      ensureCapacity($this, $this.length_1 + n | 0);
    }
  }
  function shouldCompact($this, extraCapacity) {
    var spareCapacity = _get_capacity__a9k9f3($this) - $this.length_1 | 0;
    var gaps = $this.length_1 - $this.get_size_woubt6_k$() | 0;
    return spareCapacity < extraCapacity && (gaps + spareCapacity | 0) >= extraCapacity && gaps >= (_get_capacity__a9k9f3($this) / 4 | 0);
  }
  function ensureCapacity($this, minCapacity) {
    if (minCapacity < 0)
      throw RuntimeException_init_$Create$_0('too many elements');
    if (minCapacity > _get_capacity__a9k9f3($this)) {
      var newSize = Companion_instance_3.newCapacity_k5ozfy_k$(_get_capacity__a9k9f3($this), minCapacity);
      $this.keysArray_1 = copyOfUninitializedElements($this.keysArray_1, newSize);
      var tmp = $this;
      var tmp0_safe_receiver = $this.valuesArray_1;
      tmp.valuesArray_1 = tmp0_safe_receiver == null ? null : copyOfUninitializedElements(tmp0_safe_receiver, newSize);
      $this.presenceArray_1 = copyOf($this.presenceArray_1, newSize);
      var newHashSize = computeHashSize(Companion_instance_2, newSize);
      if (newHashSize > _get_hashSize__tftcho($this)) {
        rehash($this, newHashSize);
      }
    }
  }
  function allocateValuesArray($this) {
    var curValuesArray = $this.valuesArray_1;
    if (!(curValuesArray == null))
      return curValuesArray;
    var newValuesArray = arrayOfUninitializedElements(_get_capacity__a9k9f3($this));
    $this.valuesArray_1 = newValuesArray;
    return newValuesArray;
  }
  function hash($this, key) {
    return key == null ? 0 : imul(hashCode(key), -1640531527) >>> $this.hashShift_1 | 0;
  }
  function compact($this, updateHashArray) {
    var i = 0;
    var j = 0;
    var valuesArray = $this.valuesArray_1;
    while (i < $this.length_1) {
      var hash = $this.presenceArray_1[i];
      if (hash >= 0) {
        $this.keysArray_1[j] = $this.keysArray_1[i];
        if (!(valuesArray == null)) {
          valuesArray[j] = valuesArray[i];
        }
        if (updateHashArray) {
          $this.presenceArray_1[j] = hash;
          $this.hashArray_1[hash] = j + 1 | 0;
        }
        j = j + 1 | 0;
      }
      i = i + 1 | 0;
    }
    resetRange($this.keysArray_1, j, $this.length_1);
    if (valuesArray == null)
      null;
    else {
      resetRange(valuesArray, j, $this.length_1);
    }
    $this.length_1 = j;
  }
  function rehash($this, newHashSize) {
    registerModification($this);
    if ($this.length_1 > $this._size_1) {
      compact($this, false);
    }
    $this.hashArray_1 = new Int32Array(newHashSize);
    $this.hashShift_1 = computeShift(Companion_instance_2, newHashSize);
    var i = 0;
    while (i < $this.length_1) {
      var tmp0 = i;
      i = tmp0 + 1 | 0;
      if (!putRehash($this, tmp0)) {
        throw IllegalStateException_init_$Create$_0('This cannot happen with fixed magic multiplier and grow-only hash array. Have object hashCodes changed?');
      }
    }
  }
  function putRehash($this, i) {
    var hash_0 = hash($this, $this.keysArray_1[i]);
    var probesLeft = $this.maxProbeDistance_1;
    while (true) {
      var index = $this.hashArray_1[hash_0];
      if (index === 0) {
        $this.hashArray_1[hash_0] = i + 1 | 0;
        $this.presenceArray_1[i] = hash_0;
        return true;
      }
      probesLeft = probesLeft - 1 | 0;
      if (probesLeft < 0)
        return false;
      var tmp0 = hash_0;
      hash_0 = tmp0 - 1 | 0;
      if (tmp0 === 0)
        hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
    }
  }
  function findKey($this, key) {
    var hash_0 = hash($this, key);
    var probesLeft = $this.maxProbeDistance_1;
    while (true) {
      var index = $this.hashArray_1[hash_0];
      if (index === 0)
        return -1;
      if (index > 0 && equals($this.keysArray_1[index - 1 | 0], key))
        return index - 1 | 0;
      probesLeft = probesLeft - 1 | 0;
      if (probesLeft < 0)
        return -1;
      var tmp0 = hash_0;
      hash_0 = tmp0 - 1 | 0;
      if (tmp0 === 0)
        hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
    }
  }
  function addKey($this, key) {
    $this.checkIsMutable_h5js84_k$();
    retry: while (true) {
      var hash_0 = hash($this, key);
      var tentativeMaxProbeDistance = coerceAtMost(imul($this.maxProbeDistance_1, 2), _get_hashSize__tftcho($this) / 2 | 0);
      var probeDistance = 0;
      while (true) {
        var index = $this.hashArray_1[hash_0];
        if (index <= 0) {
          if ($this.length_1 >= _get_capacity__a9k9f3($this)) {
            ensureExtraCapacity($this, 1);
            continue retry;
          }
          var tmp1 = $this.length_1;
          $this.length_1 = tmp1 + 1 | 0;
          var putIndex = tmp1;
          $this.keysArray_1[putIndex] = key;
          $this.presenceArray_1[putIndex] = hash_0;
          $this.hashArray_1[hash_0] = putIndex + 1 | 0;
          $this._size_1 = $this._size_1 + 1 | 0;
          registerModification($this);
          if (probeDistance > $this.maxProbeDistance_1)
            $this.maxProbeDistance_1 = probeDistance;
          return putIndex;
        }
        if (equals($this.keysArray_1[index - 1 | 0], key)) {
          return -index | 0;
        }
        probeDistance = probeDistance + 1 | 0;
        if (probeDistance > tentativeMaxProbeDistance) {
          rehash($this, imul(_get_hashSize__tftcho($this), 2));
          continue retry;
        }
        var tmp4 = hash_0;
        hash_0 = tmp4 - 1 | 0;
        if (tmp4 === 0)
          hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
      }
    }
  }
  function removeEntryAt($this, index) {
    resetAt($this.keysArray_1, index);
    var tmp0_safe_receiver = $this.valuesArray_1;
    if (tmp0_safe_receiver == null)
      null;
    else {
      resetAt(tmp0_safe_receiver, index);
    }
    removeHashAt($this, $this.presenceArray_1[index]);
    $this.presenceArray_1[index] = -1;
    $this._size_1 = $this._size_1 - 1 | 0;
    registerModification($this);
  }
  function removeHashAt($this, removedHash) {
    var hash_0 = removedHash;
    var hole = removedHash;
    var probeDistance = 0;
    var patchAttemptsLeft = coerceAtMost(imul($this.maxProbeDistance_1, 2), _get_hashSize__tftcho($this) / 2 | 0);
    while (true) {
      var tmp0 = hash_0;
      hash_0 = tmp0 - 1 | 0;
      if (tmp0 === 0)
        hash_0 = _get_hashSize__tftcho($this) - 1 | 0;
      probeDistance = probeDistance + 1 | 0;
      if (probeDistance > $this.maxProbeDistance_1) {
        $this.hashArray_1[hole] = 0;
        return Unit_instance;
      }
      var index = $this.hashArray_1[hash_0];
      if (index === 0) {
        $this.hashArray_1[hole] = 0;
        return Unit_instance;
      }
      if (index < 0) {
        $this.hashArray_1[hole] = -1;
        hole = hash_0;
        probeDistance = 0;
      } else {
        var otherHash = hash($this, $this.keysArray_1[index - 1 | 0]);
        if (((otherHash - hash_0 | 0) & (_get_hashSize__tftcho($this) - 1 | 0)) >= probeDistance) {
          $this.hashArray_1[hole] = index;
          $this.presenceArray_1[index - 1 | 0] = hole;
          hole = hash_0;
          probeDistance = 0;
        }
      }
      patchAttemptsLeft = patchAttemptsLeft - 1 | 0;
      if (patchAttemptsLeft < 0) {
        $this.hashArray_1[hole] = -1;
        return Unit_instance;
      }
    }
  }
  function contentEquals($this, other) {
    return $this._size_1 === other.get_size_woubt6_k$() && $this.containsAllEntries_m9iqdx_k$(other.get_entries_p20ztl_k$());
  }
  function Companion_2() {
    this.MAGIC_1 = -1640531527;
    this.INITIAL_CAPACITY_1 = 8;
    this.INITIAL_MAX_PROBE_DISTANCE_1 = 2;
    this.TOMBSTONE_1 = -1;
  }
  var Companion_instance_2;
  function Companion_getInstance_2() {
    return Companion_instance_2;
  }
  function Itr(map) {
    this.map_1 = map;
    this.index_1 = 0;
    this.lastIndex_1 = -1;
    this.expectedModCount_1 = this.map_1.modCount_1;
    this.initNext_evzkid_k$();
  }
  protoOf(Itr).initNext_evzkid_k$ = function () {
    while (this.index_1 < this.map_1.length_1 && this.map_1.presenceArray_1[this.index_1] < 0) {
      this.index_1 = this.index_1 + 1 | 0;
    }
  };
  protoOf(Itr).hasNext_bitz1p_k$ = function () {
    return this.index_1 < this.map_1.length_1;
  };
  protoOf(Itr).remove_ldkf9o_k$ = function () {
    this.checkForComodification_o4dljl_k$();
    // Inline function 'kotlin.check' call
    // Inline function 'kotlin.contracts.contract' call
    if (!!(this.lastIndex_1 === -1)) {
      // Inline function 'kotlin.collections.Itr.remove.<anonymous>' call
      var message = 'Call next() before removing element from the iterator.';
      throw IllegalStateException_init_$Create$_0(toString_1(message));
    }
    this.map_1.checkIsMutable_h5js84_k$();
    removeEntryAt(this.map_1, this.lastIndex_1);
    this.lastIndex_1 = -1;
    this.expectedModCount_1 = this.map_1.modCount_1;
  };
  protoOf(Itr).checkForComodification_o4dljl_k$ = function () {
    if (!(this.map_1.modCount_1 === this.expectedModCount_1))
      throw ConcurrentModificationException_init_$Create$();
  };
  function EntriesItr(map) {
    Itr.call(this, map);
  }
  protoOf(EntriesItr).next_20eer_k$ = function () {
    this.checkForComodification_o4dljl_k$();
    if (this.index_1 >= this.map_1.length_1)
      throw NoSuchElementException_init_$Create$();
    var tmp = this;
    var tmp1 = this.index_1;
    this.index_1 = tmp1 + 1 | 0;
    tmp.lastIndex_1 = tmp1;
    var result = new EntryRef(this.map_1, this.lastIndex_1);
    this.initNext_evzkid_k$();
    return result;
  };
  protoOf(EntriesItr).nextHashCode_b13whm_k$ = function () {
    if (this.index_1 >= this.map_1.length_1)
      throw NoSuchElementException_init_$Create$();
    var tmp = this;
    var tmp1 = this.index_1;
    this.index_1 = tmp1 + 1 | 0;
    tmp.lastIndex_1 = tmp1;
    // Inline function 'kotlin.hashCode' call
    var tmp0_safe_receiver = this.map_1.keysArray_1[this.lastIndex_1];
    var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : hashCode(tmp0_safe_receiver);
    var tmp_0 = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
    // Inline function 'kotlin.hashCode' call
    var tmp0_safe_receiver_0 = ensureNotNull(this.map_1.valuesArray_1)[this.lastIndex_1];
    var tmp1_elvis_lhs_0 = tmp0_safe_receiver_0 == null ? null : hashCode(tmp0_safe_receiver_0);
    var result = tmp_0 ^ (tmp1_elvis_lhs_0 == null ? 0 : tmp1_elvis_lhs_0);
    this.initNext_evzkid_k$();
    return result;
  };
  protoOf(EntriesItr).nextAppendString_konuli_k$ = function (sb) {
    if (this.index_1 >= this.map_1.length_1)
      throw NoSuchElementException_init_$Create$();
    var tmp = this;
    var tmp1 = this.index_1;
    this.index_1 = tmp1 + 1 | 0;
    tmp.lastIndex_1 = tmp1;
    var key = this.map_1.keysArray_1[this.lastIndex_1];
    if (equals(key, this.map_1)) {
      sb.append_22ad7x_k$('(this Map)');
    } else {
      sb.append_t8pm91_k$(key);
    }
    sb.append_58al37_k$(_Char___init__impl__6a9atx(61));
    var value = ensureNotNull(this.map_1.valuesArray_1)[this.lastIndex_1];
    if (equals(value, this.map_1)) {
      sb.append_22ad7x_k$('(this Map)');
    } else {
      sb.append_t8pm91_k$(value);
    }
    this.initNext_evzkid_k$();
  };
  function EntryRef(map, index) {
    this.map_1 = map;
    this.index_1 = index;
  }
  protoOf(EntryRef).get_key_18j28a_k$ = function () {
    return this.map_1.keysArray_1[this.index_1];
  };
  protoOf(EntryRef).get_value_j01efc_k$ = function () {
    return ensureNotNull(this.map_1.valuesArray_1)[this.index_1];
  };
  protoOf(EntryRef).equals = function (other) {
    var tmp;
    var tmp_0;
    if (!(other == null) ? isInterface(other, Entry) : false) {
      tmp_0 = equals(other.get_key_18j28a_k$(), this.get_key_18j28a_k$());
    } else {
      tmp_0 = false;
    }
    if (tmp_0) {
      tmp = equals(other.get_value_j01efc_k$(), this.get_value_j01efc_k$());
    } else {
      tmp = false;
    }
    return tmp;
  };
  protoOf(EntryRef).hashCode = function () {
    // Inline function 'kotlin.hashCode' call
    var tmp0_safe_receiver = this.get_key_18j28a_k$();
    var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : hashCode(tmp0_safe_receiver);
    var tmp = tmp1_elvis_lhs == null ? 0 : tmp1_elvis_lhs;
    // Inline function 'kotlin.hashCode' call
    var tmp0_safe_receiver_0 = this.get_value_j01efc_k$();
    var tmp1_elvis_lhs_0 = tmp0_safe_receiver_0 == null ? null : hashCode(tmp0_safe_receiver_0);
    return tmp ^ (tmp1_elvis_lhs_0 == null ? 0 : tmp1_elvis_lhs_0);
  };
  protoOf(EntryRef).toString = function () {
    return toString_0(this.get_key_18j28a_k$()) + '=' + toString_0(this.get_value_j01efc_k$());
  };
  function InternalHashMap(keysArray, valuesArray, presenceArray, hashArray, maxProbeDistance, length) {
    this.keysArray_1 = keysArray;
    this.valuesArray_1 = valuesArray;
    this.presenceArray_1 = presenceArray;
    this.hashArray_1 = hashArray;
    this.maxProbeDistance_1 = maxProbeDistance;
    this.length_1 = length;
    this.hashShift_1 = computeShift(Companion_instance_2, _get_hashSize__tftcho(this));
    this.modCount_1 = 0;
    this._size_1 = 0;
    this.isReadOnly_1 = false;
  }
  protoOf(InternalHashMap).get_size_woubt6_k$ = function () {
    return this._size_1;
  };
  protoOf(InternalHashMap).get_wei43m_k$ = function (key) {
    var index = findKey(this, key);
    if (index < 0)
      return null;
    return ensureNotNull(this.valuesArray_1)[index];
  };
  protoOf(InternalHashMap).contains_vbgn2f_k$ = function (key) {
    return findKey(this, key) >= 0;
  };
  protoOf(InternalHashMap).put_4fpzoq_k$ = function (key, value) {
    var index = addKey(this, key);
    var valuesArray = allocateValuesArray(this);
    if (index < 0) {
      var oldValue = valuesArray[(-index | 0) - 1 | 0];
      valuesArray[(-index | 0) - 1 | 0] = value;
      return oldValue;
    } else {
      valuesArray[index] = value;
      return null;
    }
  };
  protoOf(InternalHashMap).remove_gppy8k_k$ = function (key) {
    this.checkIsMutable_h5js84_k$();
    var index = findKey(this, key);
    if (index < 0)
      return null;
    var oldValue = ensureNotNull(this.valuesArray_1)[index];
    removeEntryAt(this, index);
    return oldValue;
  };
  protoOf(InternalHashMap).equals = function (other) {
    var tmp;
    if (other === this) {
      tmp = true;
    } else {
      var tmp_0;
      if (!(other == null) ? isInterface(other, KtMap) : false) {
        tmp_0 = contentEquals(this, other);
      } else {
        tmp_0 = false;
      }
      tmp = tmp_0;
    }
    return tmp;
  };
  protoOf(InternalHashMap).hashCode = function () {
    var result = 0;
    var it = this.entriesIterator_or017i_k$();
    while (it.hasNext_bitz1p_k$()) {
      result = result + it.nextHashCode_b13whm_k$() | 0;
    }
    return result;
  };
  protoOf(InternalHashMap).toString = function () {
    var sb = StringBuilder_init_$Create$(2 + imul(this._size_1, 3) | 0);
    sb.append_22ad7x_k$('{');
    var i = 0;
    var it = this.entriesIterator_or017i_k$();
    while (it.hasNext_bitz1p_k$()) {
      if (i > 0) {
        sb.append_22ad7x_k$(', ');
      }
      it.nextAppendString_konuli_k$(sb);
      i = i + 1 | 0;
    }
    sb.append_22ad7x_k$('}');
    return sb.toString();
  };
  protoOf(InternalHashMap).checkIsMutable_h5js84_k$ = function () {
    if (this.isReadOnly_1)
      throw UnsupportedOperationException_init_$Create$();
  };
  protoOf(InternalHashMap).containsEntry_jg6xfi_k$ = function (entry) {
    var index = findKey(this, entry.get_key_18j28a_k$());
    if (index < 0)
      return false;
    return equals(ensureNotNull(this.valuesArray_1)[index], entry.get_value_j01efc_k$());
  };
  protoOf(InternalHashMap).containsOtherEntry_yvdc55_k$ = function (entry) {
    return this.containsEntry_jg6xfi_k$(isInterface(entry, Entry) ? entry : THROW_CCE());
  };
  protoOf(InternalHashMap).entriesIterator_or017i_k$ = function () {
    return new EntriesItr(this);
  };
  function InternalMap() {
  }
  function LinkedHashMap_init_$Init$($this) {
    HashMap_init_$Init$_0($this);
    LinkedHashMap.call($this);
    return $this;
  }
  function LinkedHashMap_init_$Create$() {
    return LinkedHashMap_init_$Init$(objectCreate(protoOf(LinkedHashMap)));
  }
  protoOf(LinkedHashMap).checkIsMutable_jn1ih0_k$ = function () {
    return this.internalMap_1.checkIsMutable_h5js84_k$();
  };
  function LinkedHashMap() {
  }
  function CoroutineImpl(resultContinuation) {
    InterceptedCoroutine.call(this);
    this.resultContinuation_1 = resultContinuation;
    this.state_1 = 0;
    this.exceptionState_1 = 0;
    this.result_1 = null;
    this.exception_1 = null;
    this.finallyPath_1 = null;
    var tmp = this;
    var tmp0_safe_receiver = this.resultContinuation_1;
    tmp._context_1 = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.get_context_h02k06_k$();
  }
  protoOf(CoroutineImpl).get_context_h02k06_k$ = function () {
    return ensureNotNull(this._context_1);
  };
  protoOf(CoroutineImpl).resumeWith_b9cu3x_k$ = function (result) {
    var current = this;
    // Inline function 'kotlin.Result.getOrNull' call
    var tmp;
    if (_Result___get_isFailure__impl__jpiriv(result)) {
      tmp = null;
    } else {
      var tmp_0 = _Result___get_value__impl__bjfvqg(result);
      tmp = (tmp_0 == null ? true : !(tmp_0 == null)) ? tmp_0 : THROW_CCE();
    }
    var currentResult = tmp;
    var currentException = Result__exceptionOrNull_impl_p6xea9(result);
    while (true) {
      // Inline function 'kotlin.with' call
      // Inline function 'kotlin.contracts.contract' call
      var $this$with = current;
      if (currentException == null) {
        $this$with.result_1 = currentResult;
      } else {
        $this$with.state_1 = $this$with.exceptionState_1;
        $this$with.exception_1 = currentException;
      }
      try {
        var outcome = $this$with.doResume_5yljmg_k$();
        if (outcome === get_COROUTINE_SUSPENDED())
          return Unit_instance;
        currentResult = outcome;
        currentException = null;
      } catch ($p) {
        var exception = $p;
        currentResult = null;
        // Inline function 'kotlin.js.unsafeCast' call
        currentException = exception;
      }
      $this$with.releaseIntercepted_5cyqh6_k$();
      var completion = ensureNotNull($this$with.resultContinuation_1);
      if (completion instanceof CoroutineImpl) {
        current = completion;
      } else {
        if (!(currentException == null)) {
          // Inline function 'kotlin.coroutines.resumeWithException' call
          // Inline function 'kotlin.Companion.failure' call
          var exception_0 = ensureNotNull(currentException);
          var tmp$ret$2 = _Result___init__impl__xyqfz8(createFailure(exception_0));
          completion.resumeWith_dtxwbr_k$(tmp$ret$2);
        } else {
          // Inline function 'kotlin.coroutines.resume' call
          // Inline function 'kotlin.Companion.success' call
          var value = currentResult;
          var tmp$ret$4 = _Result___init__impl__xyqfz8(value);
          completion.resumeWith_dtxwbr_k$(tmp$ret$4);
        }
        return Unit_instance;
      }
    }
  };
  protoOf(CoroutineImpl).resumeWith_dtxwbr_k$ = function (result) {
    return this.resumeWith_b9cu3x_k$(result);
  };
  function CompletedContinuation() {
  }
  protoOf(CompletedContinuation).get_context_h02k06_k$ = function () {
    var message = 'This continuation is already complete';
    throw IllegalStateException_init_$Create$_0(toString_1(message));
  };
  protoOf(CompletedContinuation).resumeWith_b9cu3x_k$ = function (result) {
    // Inline function 'kotlin.error' call
    var message = 'This continuation is already complete';
    throw IllegalStateException_init_$Create$_0(toString_1(message));
  };
  protoOf(CompletedContinuation).resumeWith_dtxwbr_k$ = function (result) {
    return this.resumeWith_b9cu3x_k$(result);
  };
  protoOf(CompletedContinuation).toString = function () {
    return 'This continuation is already complete';
  };
  var CompletedContinuation_instance;
  function CompletedContinuation_getInstance() {
    return CompletedContinuation_instance;
  }
  function InterceptedCoroutine() {
    this._intercepted_1 = null;
  }
  protoOf(InterceptedCoroutine).releaseIntercepted_5cyqh6_k$ = function () {
    var intercepted = this._intercepted_1;
    if (!(intercepted == null) && !(intercepted === this)) {
      ensureNotNull(this.get_context_h02k06_k$().get_y2st91_k$(Key_instance)).releaseInterceptedContinuation_rgafzi_k$(intercepted);
    }
    this._intercepted_1 = CompletedContinuation_instance;
  };
  function createCoroutineUnintercepted(_this__u8e3s4, receiver, completion) {
    // Inline function 'kotlin.coroutines.intrinsics.createCoroutineFromSuspendFunction' call
    return new _no_name_provided__qut3iv_0(completion, _this__u8e3s4, receiver, completion);
  }
  function invokeSuspendSuperTypeWithReceiver(_this__u8e3s4, receiver, completion) {
    throw new NotImplementedError('It is intrinsic method');
  }
  function _no_name_provided__qut3iv_0($completion, $this_createCoroutineUnintercepted, $receiver, $completion$1) {
    this.$this_createCoroutineUnintercepted_1 = $this_createCoroutineUnintercepted;
    this.$receiver_1 = $receiver;
    this.$completion_1 = $completion$1;
    CoroutineImpl.call(this, isInterface($completion, Continuation) ? $completion : THROW_CCE());
  }
  protoOf(_no_name_provided__qut3iv_0).doResume_5yljmg_k$ = function () {
    if (this.exception_1 != null)
      throw this.exception_1;
    // Inline function 'kotlin.coroutines.intrinsics.createCoroutineUnintercepted.<anonymous>' call
    // Inline function 'kotlin.js.asDynamic' call
    var a = this.$this_createCoroutineUnintercepted_1;
    return typeof a === 'function' ? a(this.$receiver_1, this.$completion_1) : this.$this_createCoroutineUnintercepted_1.invoke_qns8j1_k$(this.$receiver_1, this.$completion_1);
  };
  function Exception_init_$Init$($this) {
    extendThrowable($this);
    Exception.call($this);
    return $this;
  }
  function Exception_init_$Create$() {
    var tmp = Exception_init_$Init$(objectCreate(protoOf(Exception)));
    captureStack(tmp, Exception_init_$Create$);
    return tmp;
  }
  function Exception_init_$Init$_0(message, $this) {
    extendThrowable($this, message);
    Exception.call($this);
    return $this;
  }
  function Exception_init_$Create$_0(message) {
    var tmp = Exception_init_$Init$_0(message, objectCreate(protoOf(Exception)));
    captureStack(tmp, Exception_init_$Create$_0);
    return tmp;
  }
  function Exception() {
    captureStack(this, Exception);
  }
  function IllegalArgumentException_init_$Init$($this) {
    RuntimeException_init_$Init$($this);
    IllegalArgumentException.call($this);
    return $this;
  }
  function IllegalArgumentException_init_$Create$() {
    var tmp = IllegalArgumentException_init_$Init$(objectCreate(protoOf(IllegalArgumentException)));
    captureStack(tmp, IllegalArgumentException_init_$Create$);
    return tmp;
  }
  function IllegalArgumentException_init_$Init$_0(message, $this) {
    RuntimeException_init_$Init$_0(message, $this);
    IllegalArgumentException.call($this);
    return $this;
  }
  function IllegalArgumentException_init_$Create$_0(message) {
    var tmp = IllegalArgumentException_init_$Init$_0(message, objectCreate(protoOf(IllegalArgumentException)));
    captureStack(tmp, IllegalArgumentException_init_$Create$_0);
    return tmp;
  }
  function IllegalArgumentException() {
    captureStack(this, IllegalArgumentException);
  }
  function IndexOutOfBoundsException_init_$Init$($this) {
    RuntimeException_init_$Init$($this);
    IndexOutOfBoundsException.call($this);
    return $this;
  }
  function IndexOutOfBoundsException_init_$Create$() {
    var tmp = IndexOutOfBoundsException_init_$Init$(objectCreate(protoOf(IndexOutOfBoundsException)));
    captureStack(tmp, IndexOutOfBoundsException_init_$Create$);
    return tmp;
  }
  function IndexOutOfBoundsException_init_$Init$_0(message, $this) {
    RuntimeException_init_$Init$_0(message, $this);
    IndexOutOfBoundsException.call($this);
    return $this;
  }
  function IndexOutOfBoundsException_init_$Create$_0(message) {
    var tmp = IndexOutOfBoundsException_init_$Init$_0(message, objectCreate(protoOf(IndexOutOfBoundsException)));
    captureStack(tmp, IndexOutOfBoundsException_init_$Create$_0);
    return tmp;
  }
  function IndexOutOfBoundsException() {
    captureStack(this, IndexOutOfBoundsException);
  }
  function IllegalStateException_init_$Init$($this) {
    RuntimeException_init_$Init$($this);
    IllegalStateException.call($this);
    return $this;
  }
  function IllegalStateException_init_$Create$() {
    var tmp = IllegalStateException_init_$Init$(objectCreate(protoOf(IllegalStateException)));
    captureStack(tmp, IllegalStateException_init_$Create$);
    return tmp;
  }
  function IllegalStateException_init_$Init$_0(message, $this) {
    RuntimeException_init_$Init$_0(message, $this);
    IllegalStateException.call($this);
    return $this;
  }
  function IllegalStateException_init_$Create$_0(message) {
    var tmp = IllegalStateException_init_$Init$_0(message, objectCreate(protoOf(IllegalStateException)));
    captureStack(tmp, IllegalStateException_init_$Create$_0);
    return tmp;
  }
  function IllegalStateException() {
    captureStack(this, IllegalStateException);
  }
  function UnsupportedOperationException_init_$Init$($this) {
    RuntimeException_init_$Init$($this);
    UnsupportedOperationException.call($this);
    return $this;
  }
  function UnsupportedOperationException_init_$Create$() {
    var tmp = UnsupportedOperationException_init_$Init$(objectCreate(protoOf(UnsupportedOperationException)));
    captureStack(tmp, UnsupportedOperationException_init_$Create$);
    return tmp;
  }
  function UnsupportedOperationException() {
    captureStack(this, UnsupportedOperationException);
  }
  function RuntimeException_init_$Init$($this) {
    Exception_init_$Init$($this);
    RuntimeException.call($this);
    return $this;
  }
  function RuntimeException_init_$Create$() {
    var tmp = RuntimeException_init_$Init$(objectCreate(protoOf(RuntimeException)));
    captureStack(tmp, RuntimeException_init_$Create$);
    return tmp;
  }
  function RuntimeException_init_$Init$_0(message, $this) {
    Exception_init_$Init$_0(message, $this);
    RuntimeException.call($this);
    return $this;
  }
  function RuntimeException_init_$Create$_0(message) {
    var tmp = RuntimeException_init_$Init$_0(message, objectCreate(protoOf(RuntimeException)));
    captureStack(tmp, RuntimeException_init_$Create$_0);
    return tmp;
  }
  function RuntimeException() {
    captureStack(this, RuntimeException);
  }
  function NoSuchElementException_init_$Init$($this) {
    RuntimeException_init_$Init$($this);
    NoSuchElementException.call($this);
    return $this;
  }
  function NoSuchElementException_init_$Create$() {
    var tmp = NoSuchElementException_init_$Init$(objectCreate(protoOf(NoSuchElementException)));
    captureStack(tmp, NoSuchElementException_init_$Create$);
    return tmp;
  }
  function NoSuchElementException_init_$Init$_0(message, $this) {
    RuntimeException_init_$Init$_0(message, $this);
    NoSuchElementException.call($this);
    return $this;
  }
  function NoSuchElementException_init_$Create$_0(message) {
    var tmp = NoSuchElementException_init_$Init$_0(message, objectCreate(protoOf(NoSuchElementException)));
    captureStack(tmp, NoSuchElementException_init_$Create$_0);
    return tmp;
  }
  function NoSuchElementException() {
    captureStack(this, NoSuchElementException);
  }
  function Error_init_$Init$($this) {
    extendThrowable($this);
    Error_0.call($this);
    return $this;
  }
  function Error_init_$Create$() {
    var tmp = Error_init_$Init$(objectCreate(protoOf(Error_0)));
    captureStack(tmp, Error_init_$Create$);
    return tmp;
  }
  function Error_init_$Init$_0(message, $this) {
    extendThrowable($this, message);
    Error_0.call($this);
    return $this;
  }
  function Error_0() {
    captureStack(this, Error_0);
  }
  function ArithmeticException_init_$Init$($this) {
    RuntimeException_init_$Init$($this);
    ArithmeticException.call($this);
    return $this;
  }
  function ArithmeticException_init_$Create$() {
    var tmp = ArithmeticException_init_$Init$(objectCreate(protoOf(ArithmeticException)));
    captureStack(tmp, ArithmeticException_init_$Create$);
    return tmp;
  }
  function ArithmeticException_init_$Init$_0(message, $this) {
    RuntimeException_init_$Init$_0(message, $this);
    ArithmeticException.call($this);
    return $this;
  }
  function ArithmeticException_init_$Create$_0(message) {
    var tmp = ArithmeticException_init_$Init$_0(message, objectCreate(protoOf(ArithmeticException)));
    captureStack(tmp, ArithmeticException_init_$Create$_0);
    return tmp;
  }
  function ArithmeticException() {
    captureStack(this, ArithmeticException);
  }
  function ConcurrentModificationException_init_$Init$($this) {
    RuntimeException_init_$Init$($this);
    ConcurrentModificationException.call($this);
    return $this;
  }
  function ConcurrentModificationException_init_$Create$() {
    var tmp = ConcurrentModificationException_init_$Init$(objectCreate(protoOf(ConcurrentModificationException)));
    captureStack(tmp, ConcurrentModificationException_init_$Create$);
    return tmp;
  }
  function ConcurrentModificationException() {
    captureStack(this, ConcurrentModificationException);
  }
  function NullPointerException_init_$Init$($this) {
    RuntimeException_init_$Init$($this);
    NullPointerException.call($this);
    return $this;
  }
  function NullPointerException_init_$Create$() {
    var tmp = NullPointerException_init_$Init$(objectCreate(protoOf(NullPointerException)));
    captureStack(tmp, NullPointerException_init_$Create$);
    return tmp;
  }
  function NullPointerException() {
    captureStack(this, NullPointerException);
  }
  function NoWhenBranchMatchedException_init_$Init$($this) {
    RuntimeException_init_$Init$($this);
    NoWhenBranchMatchedException.call($this);
    return $this;
  }
  function NoWhenBranchMatchedException_init_$Create$() {
    var tmp = NoWhenBranchMatchedException_init_$Init$(objectCreate(protoOf(NoWhenBranchMatchedException)));
    captureStack(tmp, NoWhenBranchMatchedException_init_$Create$);
    return tmp;
  }
  function NoWhenBranchMatchedException() {
    captureStack(this, NoWhenBranchMatchedException);
  }
  function ClassCastException_init_$Init$($this) {
    RuntimeException_init_$Init$($this);
    ClassCastException.call($this);
    return $this;
  }
  function ClassCastException_init_$Create$() {
    var tmp = ClassCastException_init_$Init$(objectCreate(protoOf(ClassCastException)));
    captureStack(tmp, ClassCastException_init_$Create$);
    return tmp;
  }
  function ClassCastException() {
    captureStack(this, ClassCastException);
  }
  function fillFrom(src, dst) {
    var srcLen = src.length;
    var dstLen = dst.length;
    var index = 0;
    // Inline function 'kotlin.js.unsafeCast' call
    var arr = dst;
    while (index < srcLen && index < dstLen) {
      var tmp = index;
      var tmp0 = index;
      index = tmp0 + 1 | 0;
      arr[tmp] = src[tmp0];
    }
    return dst;
  }
  function arrayCopyResize(source, newSize, defaultValue) {
    // Inline function 'kotlin.js.unsafeCast' call
    var result = source.slice(0, newSize);
    // Inline function 'kotlin.copyArrayType' call
    if (source.$type$ !== undefined) {
      result.$type$ = source.$type$;
    }
    var index = source.length;
    if (newSize > index) {
      // Inline function 'kotlin.js.asDynamic' call
      result.length = newSize;
      while (index < newSize) {
        var tmp0 = index;
        index = tmp0 + 1 | 0;
        result[tmp0] = defaultValue;
      }
    }
    return result;
  }
  function abs(n) {
    return n < 0 ? -n | 0 | 0 : n;
  }
  function get_sign(_this__u8e3s4) {
    return _this__u8e3s4 >> 31 | ((-_this__u8e3s4 | 0) >>> 31 | 0);
  }
  var INV_2_26;
  var INV_2_53;
  function defaultPlatformRandom() {
    _init_properties_PlatformRandom_kt__6kjv62();
    // Inline function 'kotlin.js.unsafeCast' call
    var tmp$ret$0 = Math.random() * Math.pow(2, 32) | 0;
    return Random_0(tmp$ret$0);
  }
  var properties_initialized_PlatformRandom_kt_uibhw8;
  function _init_properties_PlatformRandom_kt__6kjv62() {
    if (!properties_initialized_PlatformRandom_kt_uibhw8) {
      properties_initialized_PlatformRandom_kt_uibhw8 = true;
      // Inline function 'kotlin.math.pow' call
      INV_2_26 = Math.pow(2.0, -26);
      // Inline function 'kotlin.math.pow' call
      INV_2_53 = Math.pow(2.0, -53);
    }
  }
  function StringBuilder_init_$Init$(capacity, $this) {
    StringBuilder_init_$Init$_0($this);
    return $this;
  }
  function StringBuilder_init_$Create$(capacity) {
    return StringBuilder_init_$Init$(capacity, objectCreate(protoOf(StringBuilder)));
  }
  function StringBuilder_init_$Init$_0($this) {
    StringBuilder.call($this, '');
    return $this;
  }
  function StringBuilder_init_$Create$_0() {
    return StringBuilder_init_$Init$_0(objectCreate(protoOf(StringBuilder)));
  }
  function StringBuilder(content) {
    this.string_1 = !(content === undefined) ? content : '';
  }
  protoOf(StringBuilder).get_length_g42xv3_k$ = function () {
    // Inline function 'kotlin.js.asDynamic' call
    return this.string_1.length;
  };
  protoOf(StringBuilder).get_kdzpvg_k$ = function (index) {
    // Inline function 'kotlin.text.getOrElse' call
    var this_0 = this.string_1;
    // Inline function 'kotlin.contracts.contract' call
    var tmp;
    if (0 <= index ? index <= (charSequenceLength(this_0) - 1 | 0) : false) {
      tmp = charSequenceGet(this_0, index);
    } else {
      throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', length: ' + this.get_length_g42xv3_k$() + '}');
    }
    return tmp;
  };
  protoOf(StringBuilder).subSequence_hm5hnj_k$ = function (startIndex, endIndex) {
    // Inline function 'kotlin.text.substring' call
    // Inline function 'kotlin.js.asDynamic' call
    return this.string_1.substring(startIndex, endIndex);
  };
  protoOf(StringBuilder).append_58al37_k$ = function (value) {
    this.string_1 = this.string_1 + toString(value);
    return this;
  };
  protoOf(StringBuilder).append_jgojdo_k$ = function (value) {
    this.string_1 = this.string_1 + toString_0(value);
    return this;
  };
  protoOf(StringBuilder).append_t8pm91_k$ = function (value) {
    this.string_1 = this.string_1 + toString_0(value);
    return this;
  };
  protoOf(StringBuilder).append_uppzia_k$ = function (value) {
    return this.append_22ad7x_k$(value.toString());
  };
  protoOf(StringBuilder).append_22ad7x_k$ = function (value) {
    var tmp = this;
    var tmp_0 = this.string_1;
    tmp.string_1 = tmp_0 + (value == null ? 'null' : value);
    return this;
  };
  protoOf(StringBuilder).toString = function () {
    return this.string_1;
  };
  function uppercaseChar(_this__u8e3s4) {
    // Inline function 'kotlin.text.uppercase' call
    // Inline function 'kotlin.js.unsafeCast' call
    // Inline function 'kotlin.js.asDynamic' call
    var uppercase = toString(_this__u8e3s4).toUpperCase();
    return uppercase.length > 1 ? _this__u8e3s4 : charSequenceGet(uppercase, 0);
  }
  function checkRadix(radix) {
    if (!(2 <= radix ? radix <= 36 : false)) {
      throw IllegalArgumentException_init_$Create$_0('radix ' + radix + ' was not in valid range 2..36');
    }
    return radix;
  }
  function digitOf(char, radix) {
    // Inline function 'kotlin.let' call
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'kotlin.text.digitOf.<anonymous>' call
    var it = Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(48)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(57)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(48)) : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(90)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(65)) + 10 | 0 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(97)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(122)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(97)) + 10 | 0 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(128)) < 0 ? -1 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65313)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65338)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(65313)) + 10 | 0 : Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65345)) >= 0 && Char__compareTo_impl_ypi4mb(char, _Char___init__impl__6a9atx(65370)) <= 0 ? Char__minus_impl_a2frrh(char, _Char___init__impl__6a9atx(65345)) + 10 | 0 : digitToIntImpl(char);
    return it >= radix ? -1 : it;
  }
  function regionMatches(_this__u8e3s4, thisOffset, other, otherOffset, length, ignoreCase) {
    ignoreCase = ignoreCase === VOID ? false : ignoreCase;
    return regionMatchesImpl(_this__u8e3s4, thisOffset, other, otherOffset, length, ignoreCase);
  }
  function AbstractCollection$toString$lambda(this$0) {
    return function (it) {
      return it === this$0 ? '(this Collection)' : toString_0(it);
    };
  }
  function AbstractCollection() {
  }
  protoOf(AbstractCollection).contains_aljjnj_k$ = function (element) {
    var tmp$ret$0;
    $l$block_0: {
      // Inline function 'kotlin.collections.any' call
      var tmp;
      if (isInterface(this, Collection)) {
        tmp = this.isEmpty_y1axqb_k$();
      } else {
        tmp = false;
      }
      if (tmp) {
        tmp$ret$0 = false;
        break $l$block_0;
      }
      var tmp0_iterator = this.iterator_jk1svi_k$();
      while (tmp0_iterator.hasNext_bitz1p_k$()) {
        var element_0 = tmp0_iterator.next_20eer_k$();
        // Inline function 'kotlin.collections.AbstractCollection.contains.<anonymous>' call
        if (equals(element_0, element)) {
          tmp$ret$0 = true;
          break $l$block_0;
        }
      }
      tmp$ret$0 = false;
    }
    return tmp$ret$0;
  };
  protoOf(AbstractCollection).containsAll_bwkf3g_k$ = function (elements) {
    var tmp$ret$0;
    $l$block_0: {
      // Inline function 'kotlin.collections.all' call
      var tmp;
      if (isInterface(elements, Collection)) {
        tmp = elements.isEmpty_y1axqb_k$();
      } else {
        tmp = false;
      }
      if (tmp) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
      var tmp0_iterator = elements.iterator_jk1svi_k$();
      while (tmp0_iterator.hasNext_bitz1p_k$()) {
        var element = tmp0_iterator.next_20eer_k$();
        // Inline function 'kotlin.collections.AbstractCollection.containsAll.<anonymous>' call
        if (!this.contains_aljjnj_k$(element)) {
          tmp$ret$0 = false;
          break $l$block_0;
        }
      }
      tmp$ret$0 = true;
    }
    return tmp$ret$0;
  };
  protoOf(AbstractCollection).isEmpty_y1axqb_k$ = function () {
    return this.get_size_woubt6_k$() === 0;
  };
  protoOf(AbstractCollection).toString = function () {
    return joinToString_0(this, ', ', '[', ']', VOID, VOID, AbstractCollection$toString$lambda(this));
  };
  protoOf(AbstractCollection).toArray = function () {
    return collectionToArray(this);
  };
  function IteratorImpl_0($outer) {
    this.$this_1 = $outer;
    this.index_1 = 0;
  }
  protoOf(IteratorImpl_0).hasNext_bitz1p_k$ = function () {
    return this.index_1 < this.$this_1.get_size_woubt6_k$();
  };
  protoOf(IteratorImpl_0).next_20eer_k$ = function () {
    if (!this.hasNext_bitz1p_k$())
      throw NoSuchElementException_init_$Create$();
    var tmp1 = this.index_1;
    this.index_1 = tmp1 + 1 | 0;
    return this.$this_1.get_c1px32_k$(tmp1);
  };
  function Companion_3() {
    this.maxArraySize_1 = 2147483639;
  }
  protoOf(Companion_3).checkElementIndex_s0yg86_k$ = function (index, size) {
    if (index < 0 || index >= size) {
      throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', size: ' + size);
    }
  };
  protoOf(Companion_3).checkPositionIndex_w4k0on_k$ = function (index, size) {
    if (index < 0 || index > size) {
      throw IndexOutOfBoundsException_init_$Create$_0('index: ' + index + ', size: ' + size);
    }
  };
  protoOf(Companion_3).checkRangeIndexes_mmy49x_k$ = function (fromIndex, toIndex, size) {
    if (fromIndex < 0 || toIndex > size) {
      throw IndexOutOfBoundsException_init_$Create$_0('fromIndex: ' + fromIndex + ', toIndex: ' + toIndex + ', size: ' + size);
    }
    if (fromIndex > toIndex) {
      throw IllegalArgumentException_init_$Create$_0('fromIndex: ' + fromIndex + ' > toIndex: ' + toIndex);
    }
  };
  protoOf(Companion_3).newCapacity_k5ozfy_k$ = function (oldCapacity, minCapacity) {
    var newCapacity = oldCapacity + (oldCapacity >> 1) | 0;
    if ((newCapacity - minCapacity | 0) < 0)
      newCapacity = minCapacity;
    if ((newCapacity - 2147483639 | 0) > 0)
      newCapacity = minCapacity > 2147483639 ? 2147483647 : 2147483639;
    return newCapacity;
  };
  protoOf(Companion_3).orderedHashCode_srkix_k$ = function (c) {
    var hashCode_0 = 1;
    var tmp0_iterator = c.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var e = tmp0_iterator.next_20eer_k$();
      var tmp = imul(31, hashCode_0);
      var tmp2_elvis_lhs = e == null ? null : hashCode(e);
      hashCode_0 = tmp + (tmp2_elvis_lhs == null ? 0 : tmp2_elvis_lhs) | 0;
    }
    return hashCode_0;
  };
  protoOf(Companion_3).orderedEquals_jt170c_k$ = function (c, other) {
    if (!(c.get_size_woubt6_k$() === other.get_size_woubt6_k$()))
      return false;
    var otherIterator = other.iterator_jk1svi_k$();
    var tmp0_iterator = c.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var elem = tmp0_iterator.next_20eer_k$();
      var elemOther = otherIterator.next_20eer_k$();
      if (!equals(elem, elemOther)) {
        return false;
      }
    }
    return true;
  };
  var Companion_instance_3;
  function Companion_getInstance_3() {
    return Companion_instance_3;
  }
  function AbstractList() {
    AbstractCollection.call(this);
  }
  protoOf(AbstractList).iterator_jk1svi_k$ = function () {
    return new IteratorImpl_0(this);
  };
  protoOf(AbstractList).equals = function (other) {
    if (other === this)
      return true;
    if (!(!(other == null) ? isInterface(other, KtList) : false))
      return false;
    return Companion_instance_3.orderedEquals_jt170c_k$(this, other);
  };
  protoOf(AbstractList).hashCode = function () {
    return Companion_instance_3.orderedHashCode_srkix_k$(this);
  };
  function toString_2($this, o) {
    return o === $this ? '(this Map)' : toString_0(o);
  }
  function implFindEntry($this, key) {
    var tmp$ret$1;
    $l$block: {
      // Inline function 'kotlin.collections.firstOrNull' call
      var tmp0_iterator = $this.get_entries_p20ztl_k$().iterator_jk1svi_k$();
      while (tmp0_iterator.hasNext_bitz1p_k$()) {
        var element = tmp0_iterator.next_20eer_k$();
        // Inline function 'kotlin.collections.AbstractMap.implFindEntry.<anonymous>' call
        if (equals(element.get_key_18j28a_k$(), key)) {
          tmp$ret$1 = element;
          break $l$block;
        }
      }
      tmp$ret$1 = null;
    }
    return tmp$ret$1;
  }
  function Companion_4() {
  }
  var Companion_instance_4;
  function Companion_getInstance_4() {
    return Companion_instance_4;
  }
  function AbstractMap$toString$lambda(this$0) {
    return function (it) {
      return this$0.toString_shrnxz_k$(it);
    };
  }
  function AbstractMap() {
    this._keys_1 = null;
    this._values_1 = null;
  }
  protoOf(AbstractMap).containsKey_aw81wo_k$ = function (key) {
    return !(implFindEntry(this, key) == null);
  };
  protoOf(AbstractMap).containsEntry_50dpfo_k$ = function (entry) {
    if (!(!(entry == null) ? isInterface(entry, Entry) : false))
      return false;
    var key = entry.get_key_18j28a_k$();
    var value = entry.get_value_j01efc_k$();
    // Inline function 'kotlin.collections.get' call
    var ourValue = (isInterface(this, KtMap) ? this : THROW_CCE()).get_wei43m_k$(key);
    if (!equals(value, ourValue)) {
      return false;
    }
    var tmp;
    if (ourValue == null) {
      // Inline function 'kotlin.collections.containsKey' call
      tmp = !(isInterface(this, KtMap) ? this : THROW_CCE()).containsKey_aw81wo_k$(key);
    } else {
      tmp = false;
    }
    if (tmp) {
      return false;
    }
    return true;
  };
  protoOf(AbstractMap).equals = function (other) {
    if (other === this)
      return true;
    if (!(!(other == null) ? isInterface(other, KtMap) : false))
      return false;
    if (!(this.get_size_woubt6_k$() === other.get_size_woubt6_k$()))
      return false;
    var tmp$ret$0;
    $l$block_0: {
      // Inline function 'kotlin.collections.all' call
      var this_0 = other.get_entries_p20ztl_k$();
      var tmp;
      if (isInterface(this_0, Collection)) {
        tmp = this_0.isEmpty_y1axqb_k$();
      } else {
        tmp = false;
      }
      if (tmp) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
      var tmp0_iterator = this_0.iterator_jk1svi_k$();
      while (tmp0_iterator.hasNext_bitz1p_k$()) {
        var element = tmp0_iterator.next_20eer_k$();
        // Inline function 'kotlin.collections.AbstractMap.equals.<anonymous>' call
        if (!this.containsEntry_50dpfo_k$(element)) {
          tmp$ret$0 = false;
          break $l$block_0;
        }
      }
      tmp$ret$0 = true;
    }
    return tmp$ret$0;
  };
  protoOf(AbstractMap).get_wei43m_k$ = function (key) {
    var tmp0_safe_receiver = implFindEntry(this, key);
    return tmp0_safe_receiver == null ? null : tmp0_safe_receiver.get_value_j01efc_k$();
  };
  protoOf(AbstractMap).hashCode = function () {
    return hashCode(this.get_entries_p20ztl_k$());
  };
  protoOf(AbstractMap).get_size_woubt6_k$ = function () {
    return this.get_entries_p20ztl_k$().get_size_woubt6_k$();
  };
  protoOf(AbstractMap).toString = function () {
    var tmp = this.get_entries_p20ztl_k$();
    return joinToString_0(tmp, ', ', '{', '}', VOID, VOID, AbstractMap$toString$lambda(this));
  };
  protoOf(AbstractMap).toString_shrnxz_k$ = function (entry) {
    return toString_2(this, entry.get_key_18j28a_k$()) + '=' + toString_2(this, entry.get_value_j01efc_k$());
  };
  function Companion_5() {
  }
  protoOf(Companion_5).unorderedHashCode_8c2ypq_k$ = function (c) {
    var hashCode_0 = 0;
    var tmp0_iterator = c.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var element = tmp0_iterator.next_20eer_k$();
      var tmp = hashCode_0;
      var tmp2_elvis_lhs = element == null ? null : hashCode(element);
      hashCode_0 = tmp + (tmp2_elvis_lhs == null ? 0 : tmp2_elvis_lhs) | 0;
    }
    return hashCode_0;
  };
  protoOf(Companion_5).setEquals_mjzluv_k$ = function (c, other) {
    if (!(c.get_size_woubt6_k$() === other.get_size_woubt6_k$()))
      return false;
    // Inline function 'kotlin.collections.containsAll' call
    return c.containsAll_bwkf3g_k$(other);
  };
  var Companion_instance_5;
  function Companion_getInstance_5() {
    return Companion_instance_5;
  }
  function collectionToArrayCommonImpl(collection) {
    if (collection.isEmpty_y1axqb_k$()) {
      // Inline function 'kotlin.emptyArray' call
      return [];
    }
    // Inline function 'kotlin.arrayOfNulls' call
    var size = collection.get_size_woubt6_k$();
    var destination = fillArrayVal(Array(size), null);
    var iterator = collection.iterator_jk1svi_k$();
    var index = 0;
    while (iterator.hasNext_bitz1p_k$()) {
      var tmp0 = index;
      index = tmp0 + 1 | 0;
      destination[tmp0] = iterator.next_20eer_k$();
    }
    return destination;
  }
  function listOf_0(elements) {
    return elements.length > 0 ? asList(elements) : emptyList();
  }
  function emptyList() {
    return EmptyList_getInstance();
  }
  function EmptyList() {
    EmptyList_instance = this;
    this.serialVersionUID_1 = new Long(-1478467534, -1720727600);
  }
  protoOf(EmptyList).equals = function (other) {
    var tmp;
    if (!(other == null) ? isInterface(other, KtList) : false) {
      tmp = other.isEmpty_y1axqb_k$();
    } else {
      tmp = false;
    }
    return tmp;
  };
  protoOf(EmptyList).hashCode = function () {
    return 1;
  };
  protoOf(EmptyList).toString = function () {
    return '[]';
  };
  protoOf(EmptyList).get_size_woubt6_k$ = function () {
    return 0;
  };
  protoOf(EmptyList).isEmpty_y1axqb_k$ = function () {
    return true;
  };
  protoOf(EmptyList).containsAll_4yme17_k$ = function (elements) {
    return elements.isEmpty_y1axqb_k$();
  };
  protoOf(EmptyList).containsAll_bwkf3g_k$ = function (elements) {
    return this.containsAll_4yme17_k$(elements);
  };
  protoOf(EmptyList).get_c1px32_k$ = function (index) {
    throw IndexOutOfBoundsException_init_$Create$_0("Empty list doesn't contain element at index " + index + '.');
  };
  protoOf(EmptyList).iterator_jk1svi_k$ = function () {
    return EmptyIterator_instance;
  };
  var EmptyList_instance;
  function EmptyList_getInstance() {
    if (EmptyList_instance == null)
      new EmptyList();
    return EmptyList_instance;
  }
  function EmptyIterator() {
  }
  protoOf(EmptyIterator).hasNext_bitz1p_k$ = function () {
    return false;
  };
  protoOf(EmptyIterator).next_20eer_k$ = function () {
    throw NoSuchElementException_init_$Create$();
  };
  var EmptyIterator_instance;
  function EmptyIterator_getInstance() {
    return EmptyIterator_instance;
  }
  function optimizeReadOnlyList(_this__u8e3s4) {
    switch (_this__u8e3s4.get_size_woubt6_k$()) {
      case 0:
        return emptyList();
      case 1:
        return listOf(_this__u8e3s4.get_c1px32_k$(0));
      default:
        return _this__u8e3s4;
    }
  }
  function asCollection(_this__u8e3s4) {
    return new ArrayAsCollection(_this__u8e3s4, false);
  }
  function arrayListOf(elements) {
    return elements.length === 0 ? ArrayList_init_$Create$() : ArrayList_init_$Create$_1(new ArrayAsCollection(elements, true));
  }
  function throwIndexOverflow() {
    throw ArithmeticException_init_$Create$_0('Index overflow has happened.');
  }
  function throwCountOverflow() {
    throw ArithmeticException_init_$Create$_0('Count overflow has happened.');
  }
  function get_lastIndex_0(_this__u8e3s4) {
    return _this__u8e3s4.get_size_woubt6_k$() - 1 | 0;
  }
  function ArrayAsCollection(values, isVarargs) {
    this.values_1 = values;
    this.isVarargs_1 = isVarargs;
  }
  protoOf(ArrayAsCollection).get_size_woubt6_k$ = function () {
    return this.values_1.length;
  };
  protoOf(ArrayAsCollection).isEmpty_y1axqb_k$ = function () {
    // Inline function 'kotlin.collections.isEmpty' call
    return this.values_1.length === 0;
  };
  protoOf(ArrayAsCollection).contains_ccp5tc_k$ = function (element) {
    return contains(this.values_1, element);
  };
  protoOf(ArrayAsCollection).containsAll_bwkfgd_k$ = function (elements) {
    var tmp$ret$0;
    $l$block_0: {
      // Inline function 'kotlin.collections.all' call
      var tmp;
      if (isInterface(elements, Collection)) {
        tmp = elements.isEmpty_y1axqb_k$();
      } else {
        tmp = false;
      }
      if (tmp) {
        tmp$ret$0 = true;
        break $l$block_0;
      }
      var tmp0_iterator = elements.iterator_jk1svi_k$();
      while (tmp0_iterator.hasNext_bitz1p_k$()) {
        var element = tmp0_iterator.next_20eer_k$();
        // Inline function 'kotlin.collections.ArrayAsCollection.containsAll.<anonymous>' call
        if (!this.contains_ccp5tc_k$(element)) {
          tmp$ret$0 = false;
          break $l$block_0;
        }
      }
      tmp$ret$0 = true;
    }
    return tmp$ret$0;
  };
  protoOf(ArrayAsCollection).containsAll_bwkf3g_k$ = function (elements) {
    return this.containsAll_bwkfgd_k$(elements);
  };
  protoOf(ArrayAsCollection).iterator_jk1svi_k$ = function () {
    return arrayIterator(this.values_1);
  };
  function collectionSizeOrDefault(_this__u8e3s4, default_0) {
    var tmp;
    if (isInterface(_this__u8e3s4, Collection)) {
      tmp = _this__u8e3s4.get_size_woubt6_k$();
    } else {
      tmp = default_0;
    }
    return tmp;
  }
  function addAll(_this__u8e3s4, elements) {
    if (isInterface(elements, Collection))
      return _this__u8e3s4.addAll_h3ej1q_k$(elements);
    else {
      var result = false;
      var tmp1_iterator = elements.iterator_jk1svi_k$();
      while (tmp1_iterator.hasNext_bitz1p_k$()) {
        var item = tmp1_iterator.next_20eer_k$();
        if (_this__u8e3s4.add_utx5q5_k$(item))
          result = true;
      }
      return result;
    }
  }
  function IntIterator() {
  }
  protoOf(IntIterator).next_20eer_k$ = function () {
    return this.nextInt_ujorgc_k$();
  };
  function Sequence() {
  }
  function sequence(block) {
    // Inline function 'kotlin.sequences.Sequence' call
    return new _no_name_provided__qut3iv_1(block);
  }
  function SequenceScope() {
  }
  function iterator(block) {
    var iterator = new SequenceBuilderIterator();
    iterator.nextStep_1 = createCoroutineUnintercepted(block, iterator, iterator);
    return iterator;
  }
  function nextNotReady($this) {
    if (!$this.hasNext_bitz1p_k$())
      throw NoSuchElementException_init_$Create$();
    else
      return $this.next_20eer_k$();
  }
  function exceptionalState($this) {
    switch ($this.state_1) {
      case 4:
        return NoSuchElementException_init_$Create$();
      case 5:
        return IllegalStateException_init_$Create$_0('Iterator has failed.');
      default:
        return IllegalStateException_init_$Create$_0('Unexpected state of the iterator: ' + $this.state_1);
    }
  }
  function SequenceBuilderIterator() {
    SequenceScope.call(this);
    this.state_1 = 0;
    this.nextValue_1 = null;
    this.nextIterator_1 = null;
    this.nextStep_1 = null;
  }
  protoOf(SequenceBuilderIterator).hasNext_bitz1p_k$ = function () {
    while (true) {
      switch (this.state_1) {
        case 0:
          break;
        case 1:
          if (ensureNotNull(this.nextIterator_1).hasNext_bitz1p_k$()) {
            this.state_1 = 2;
            return true;
          } else {
            this.nextIterator_1 = null;
          }

          break;
        case 4:
          return false;
        case 3:
        case 2:
          return true;
        default:
          throw exceptionalState(this);
      }
      this.state_1 = 5;
      var step = ensureNotNull(this.nextStep_1);
      this.nextStep_1 = null;
      // Inline function 'kotlin.coroutines.resume' call
      // Inline function 'kotlin.Companion.success' call
      var tmp$ret$0 = _Result___init__impl__xyqfz8(Unit_instance);
      step.resumeWith_dtxwbr_k$(tmp$ret$0);
    }
  };
  protoOf(SequenceBuilderIterator).next_20eer_k$ = function () {
    switch (this.state_1) {
      case 0:
      case 1:
        return nextNotReady(this);
      case 2:
        this.state_1 = 1;
        return ensureNotNull(this.nextIterator_1).next_20eer_k$();
      case 3:
        this.state_1 = 0;
        var tmp = this.nextValue_1;
        var result = (tmp == null ? true : !(tmp == null)) ? tmp : THROW_CCE();
        this.nextValue_1 = null;
        return result;
      default:
        throw exceptionalState(this);
    }
  };
  protoOf(SequenceBuilderIterator).yield_3xhcex_k$ = function (value, $completion) {
    this.nextValue_1 = value;
    this.state_1 = 3;
    // Inline function 'kotlin.sequences.SequenceBuilderIterator.yield.<anonymous>' call
    this.nextStep_1 = $completion;
    return get_COROUTINE_SUSPENDED();
  };
  protoOf(SequenceBuilderIterator).resumeWith_n4kc79_k$ = function (result) {
    // Inline function 'kotlin.getOrThrow' call
    throwOnFailure(result);
    var tmp = _Result___get_value__impl__bjfvqg(result);
    (tmp == null ? true : !(tmp == null)) || THROW_CCE();
    this.state_1 = 4;
  };
  protoOf(SequenceBuilderIterator).resumeWith_dtxwbr_k$ = function (result) {
    return this.resumeWith_n4kc79_k$(result);
  };
  protoOf(SequenceBuilderIterator).get_context_h02k06_k$ = function () {
    return EmptyCoroutineContext_getInstance();
  };
  function _no_name_provided__qut3iv_1($block) {
    this.$block_1 = $block;
  }
  protoOf(_no_name_provided__qut3iv_1).iterator_jk1svi_k$ = function () {
    // Inline function 'kotlin.sequences.sequence.<anonymous>' call
    return iterator(this.$block_1);
  };
  function TransformingSequence$iterator$1(this$0) {
    this.this$0__1 = this$0;
    this.iterator_1 = this$0.sequence_1.iterator_jk1svi_k$();
  }
  protoOf(TransformingSequence$iterator$1).next_20eer_k$ = function () {
    return this.this$0__1.transformer_1(this.iterator_1.next_20eer_k$());
  };
  protoOf(TransformingSequence$iterator$1).hasNext_bitz1p_k$ = function () {
    return this.iterator_1.hasNext_bitz1p_k$();
  };
  function TransformingSequence(sequence, transformer) {
    this.sequence_1 = sequence;
    this.transformer_1 = transformer;
  }
  protoOf(TransformingSequence).iterator_jk1svi_k$ = function () {
    return new TransformingSequence$iterator$1(this);
  };
  function calcNext($this) {
    while ($this.iterator_1.hasNext_bitz1p_k$()) {
      var item = $this.iterator_1.next_20eer_k$();
      if ($this.this$0__1.predicate_1(item) === $this.this$0__1.sendWhen_1) {
        $this.nextItem_1 = item;
        $this.nextState_1 = 1;
        return Unit_instance;
      }
    }
    $this.nextState_1 = 0;
  }
  function FilteringSequence$iterator$1(this$0) {
    this.this$0__1 = this$0;
    this.iterator_1 = this$0.sequence_1.iterator_jk1svi_k$();
    this.nextState_1 = -1;
    this.nextItem_1 = null;
  }
  protoOf(FilteringSequence$iterator$1).next_20eer_k$ = function () {
    if (this.nextState_1 === -1) {
      calcNext(this);
    }
    if (this.nextState_1 === 0)
      throw NoSuchElementException_init_$Create$();
    var result = this.nextItem_1;
    this.nextItem_1 = null;
    this.nextState_1 = -1;
    return (result == null ? true : !(result == null)) ? result : THROW_CCE();
  };
  protoOf(FilteringSequence$iterator$1).hasNext_bitz1p_k$ = function () {
    if (this.nextState_1 === -1) {
      calcNext(this);
    }
    return this.nextState_1 === 1;
  };
  function FilteringSequence(sequence, sendWhen, predicate) {
    sendWhen = sendWhen === VOID ? true : sendWhen;
    this.sequence_1 = sequence;
    this.sendWhen_1 = sendWhen;
    this.predicate_1 = predicate;
  }
  protoOf(FilteringSequence).iterator_jk1svi_k$ = function () {
    return new FilteringSequence$iterator$1(this);
  };
  function ensureItemIterator($this) {
    var itemIterator = $this.itemIterator_1;
    if (!(itemIterator == null) && itemIterator.hasNext_bitz1p_k$()) {
      $this.state_1 = 1;
      return true;
    }
    while ($this.iterator_1.hasNext_bitz1p_k$()) {
      var element = $this.iterator_1.next_20eer_k$();
      var nextItemIterator = $this.this$0__1.iterator_1($this.this$0__1.transformer_1(element));
      if (nextItemIterator.hasNext_bitz1p_k$()) {
        $this.itemIterator_1 = nextItemIterator;
        $this.state_1 = 1;
        return true;
      }
    }
    $this.state_1 = 2;
    $this.itemIterator_1 = null;
    return false;
  }
  function FlatteningSequence$iterator$1(this$0) {
    this.this$0__1 = this$0;
    this.iterator_1 = this$0.sequence_1.iterator_jk1svi_k$();
    this.itemIterator_1 = null;
    this.state_1 = 0;
  }
  protoOf(FlatteningSequence$iterator$1).next_20eer_k$ = function () {
    if (this.state_1 === 2)
      throw NoSuchElementException_init_$Create$();
    if (this.state_1 === 0 && !ensureItemIterator(this)) {
      throw NoSuchElementException_init_$Create$();
    }
    this.state_1 = 0;
    return ensureNotNull(this.itemIterator_1).next_20eer_k$();
  };
  protoOf(FlatteningSequence$iterator$1).hasNext_bitz1p_k$ = function () {
    if (this.state_1 === 1)
      return true;
    if (this.state_1 === 2)
      return false;
    return ensureItemIterator(this);
  };
  function FlatteningSequence(sequence, transformer, iterator) {
    this.sequence_1 = sequence;
    this.transformer_1 = transformer;
    this.iterator_1 = iterator;
  }
  protoOf(FlatteningSequence).iterator_jk1svi_k$ = function () {
    return new FlatteningSequence$iterator$1(this);
  };
  function compareValues(a, b) {
    if (a === b)
      return 0;
    if (a == null)
      return -1;
    if (b == null)
      return 1;
    return compareTo((!(a == null) ? isComparable(a) : false) ? a : THROW_CCE(), b);
  }
  function Continuation() {
  }
  function Key() {
  }
  var Key_instance;
  function Key_getInstance() {
    return Key_instance;
  }
  function ContinuationInterceptor() {
  }
  function EmptyCoroutineContext() {
    EmptyCoroutineContext_instance = this;
    this.serialVersionUID_1 = new Long(0, 0);
  }
  protoOf(EmptyCoroutineContext).get_y2st91_k$ = function (key) {
    return null;
  };
  protoOf(EmptyCoroutineContext).hashCode = function () {
    return 0;
  };
  protoOf(EmptyCoroutineContext).toString = function () {
    return 'EmptyCoroutineContext';
  };
  var EmptyCoroutineContext_instance;
  function EmptyCoroutineContext_getInstance() {
    if (EmptyCoroutineContext_instance == null)
      new EmptyCoroutineContext();
    return EmptyCoroutineContext_instance;
  }
  function get_COROUTINE_SUSPENDED() {
    return CoroutineSingletons_COROUTINE_SUSPENDED_getInstance();
  }
  var CoroutineSingletons_COROUTINE_SUSPENDED_instance;
  var CoroutineSingletons_UNDECIDED_instance;
  var CoroutineSingletons_RESUMED_instance;
  var CoroutineSingletons_entriesInitialized;
  function CoroutineSingletons_initEntries() {
    if (CoroutineSingletons_entriesInitialized)
      return Unit_instance;
    CoroutineSingletons_entriesInitialized = true;
    CoroutineSingletons_COROUTINE_SUSPENDED_instance = new CoroutineSingletons('COROUTINE_SUSPENDED', 0);
    CoroutineSingletons_UNDECIDED_instance = new CoroutineSingletons('UNDECIDED', 1);
    CoroutineSingletons_RESUMED_instance = new CoroutineSingletons('RESUMED', 2);
  }
  function CoroutineSingletons(name, ordinal) {
    Enum.call(this, name, ordinal);
  }
  function CoroutineSingletons_COROUTINE_SUSPENDED_getInstance() {
    CoroutineSingletons_initEntries();
    return CoroutineSingletons_COROUTINE_SUSPENDED_instance;
  }
  function enumEntries(entries) {
    return new EnumEntriesList(entries);
  }
  function EnumEntriesList(entries) {
    AbstractList.call(this);
    this.entries_1 = entries;
  }
  protoOf(EnumEntriesList).get_size_woubt6_k$ = function () {
    return this.entries_1.length;
  };
  protoOf(EnumEntriesList).get_c1px32_k$ = function (index) {
    Companion_instance_3.checkElementIndex_s0yg86_k$(index, this.entries_1.length);
    return this.entries_1[index];
  };
  protoOf(EnumEntriesList).contains_qvgeh3_k$ = function (element) {
    if (element === null)
      return false;
    var target = getOrNull(this.entries_1, element.ordinal_1);
    return target === element;
  };
  protoOf(EnumEntriesList).contains_aljjnj_k$ = function (element) {
    if (!(element instanceof Enum))
      return false;
    return this.contains_qvgeh3_k$(element instanceof Enum ? element : THROW_CCE());
  };
  function getProgressionLastElement(start, end, step) {
    var tmp;
    if (step > 0) {
      tmp = start >= end ? end : end - differenceModulo(end, start, step) | 0;
    } else if (step < 0) {
      tmp = start <= end ? end : end + differenceModulo(start, end, -step | 0) | 0;
    } else {
      throw IllegalArgumentException_init_$Create$_0('Step is zero.');
    }
    return tmp;
  }
  function differenceModulo(a, b, c) {
    return mod(mod(a, c) - mod(b, c) | 0, c);
  }
  function mod(a, b) {
    var mod = a % b | 0;
    return mod >= 0 ? mod : mod + b | 0;
  }
  function Default() {
    Default_instance = this;
    Random.call(this);
    this.defaultRandom_1 = defaultPlatformRandom();
  }
  protoOf(Default).nextBits_kty4bl_k$ = function (bitCount) {
    return this.defaultRandom_1.nextBits_kty4bl_k$(bitCount);
  };
  protoOf(Default).nextInt_ujorgc_k$ = function () {
    return this.defaultRandom_1.nextInt_ujorgc_k$();
  };
  protoOf(Default).nextInt_kn2qxo_k$ = function (until) {
    return this.defaultRandom_1.nextInt_kn2qxo_k$(until);
  };
  protoOf(Default).nextInt_ak696k_k$ = function (from, until) {
    return this.defaultRandom_1.nextInt_ak696k_k$(from, until);
  };
  var Default_instance;
  function Default_getInstance() {
    if (Default_instance == null)
      new Default();
    return Default_instance;
  }
  function Random() {
    Default_getInstance();
  }
  protoOf(Random).nextInt_ujorgc_k$ = function () {
    return this.nextBits_kty4bl_k$(32);
  };
  protoOf(Random).nextInt_kn2qxo_k$ = function (until) {
    return this.nextInt_ak696k_k$(0, until);
  };
  protoOf(Random).nextInt_ak696k_k$ = function (from, until) {
    checkRangeBounds(from, until);
    var n = until - from | 0;
    if (n > 0 || n === -2147483648) {
      var tmp;
      if ((n & (-n | 0)) === n) {
        var bitCount = fastLog2(n);
        tmp = this.nextBits_kty4bl_k$(bitCount);
      } else {
        var v;
        do {
          var bits = this.nextInt_ujorgc_k$() >>> 1 | 0;
          v = bits % n | 0;
        }
         while (((bits - v | 0) + (n - 1 | 0) | 0) < 0);
        tmp = v;
      }
      var rnd = tmp;
      return from + rnd | 0;
    } else {
      while (true) {
        var rnd_0 = this.nextInt_ujorgc_k$();
        if (from <= rnd_0 ? rnd_0 < until : false)
          return rnd_0;
      }
    }
  };
  function Random_0(seed) {
    return XorWowRandom_init_$Create$(seed, seed >> 31);
  }
  function checkRangeBounds(from, until) {
    // Inline function 'kotlin.contracts.contract' call
    var tmp;
    if (!(until > from)) {
      // Inline function 'kotlin.random.checkRangeBounds.<anonymous>' call
      var message = boundsErrorMessage(from, until);
      throw IllegalArgumentException_init_$Create$_0(toString_1(message));
    }
    return tmp;
  }
  function fastLog2(value) {
    // Inline function 'kotlin.countLeadingZeroBits' call
    return 31 - clz32(value) | 0;
  }
  function boundsErrorMessage(from, until) {
    return 'Random range is empty: [' + toString_1(from) + ', ' + toString_1(until) + ').';
  }
  function takeUpperBits(_this__u8e3s4, bitCount) {
    return (_this__u8e3s4 >>> (32 - bitCount | 0) | 0) & (-bitCount | 0) >> 31;
  }
  function XorWowRandom_init_$Init$(seed1, seed2, $this) {
    XorWowRandom.call($this, seed1, seed2, 0, 0, ~seed1, seed1 << 10 ^ (seed2 >>> 4 | 0));
    return $this;
  }
  function XorWowRandom_init_$Create$(seed1, seed2) {
    return XorWowRandom_init_$Init$(seed1, seed2, objectCreate(protoOf(XorWowRandom)));
  }
  function Companion_6() {
    Companion_instance_6 = this;
    this.serialVersionUID_1 = new Long(0, 0);
  }
  var Companion_instance_6;
  function Companion_getInstance_6() {
    if (Companion_instance_6 == null)
      new Companion_6();
    return Companion_instance_6;
  }
  function XorWowRandom(x, y, z, w, v, addend) {
    Companion_getInstance_6();
    Random.call(this);
    this.x_1 = x;
    this.y_1 = y;
    this.z_1 = z;
    this.w_1 = w;
    this.v_1 = v;
    this.addend_1 = addend;
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.contracts.contract' call
    if (!!((this.x_1 | this.y_1 | this.z_1 | this.w_1 | this.v_1) === 0)) {
      // Inline function 'kotlin.random.XorWowRandom.<anonymous>' call
      var message = 'Initial state must have at least one non-zero element.';
      throw IllegalArgumentException_init_$Create$_0(toString_1(message));
    }
    // Inline function 'kotlin.repeat' call
    // Inline function 'kotlin.contracts.contract' call
    var inductionVariable = 0;
    if (inductionVariable < 64)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        // Inline function 'kotlin.random.XorWowRandom.<anonymous>' call
        this.nextInt_ujorgc_k$();
      }
       while (inductionVariable < 64);
  }
  protoOf(XorWowRandom).nextInt_ujorgc_k$ = function () {
    var t = this.x_1;
    t = t ^ (t >>> 2 | 0);
    this.x_1 = this.y_1;
    this.y_1 = this.z_1;
    this.z_1 = this.w_1;
    var v0 = this.v_1;
    this.w_1 = v0;
    t = t ^ t << 1 ^ v0 ^ v0 << 4;
    this.v_1 = t;
    this.addend_1 = this.addend_1 + 362437 | 0;
    return t + this.addend_1 | 0;
  };
  protoOf(XorWowRandom).nextBits_kty4bl_k$ = function (bitCount) {
    return takeUpperBits(this.nextInt_ujorgc_k$(), bitCount);
  };
  function Companion_7() {
    Companion_instance_7 = this;
    this.EMPTY_1 = new IntRange(1, 0);
  }
  var Companion_instance_7;
  function Companion_getInstance_7() {
    if (Companion_instance_7 == null)
      new Companion_7();
    return Companion_instance_7;
  }
  function IntRange(start, endInclusive) {
    Companion_getInstance_7();
    IntProgression.call(this, start, endInclusive, 1);
  }
  protoOf(IntRange).get_start_iypx6h_k$ = function () {
    return this.first_1;
  };
  protoOf(IntRange).get_endInclusive_r07xpi_k$ = function () {
    return this.last_1;
  };
  protoOf(IntRange).isEmpty_y1axqb_k$ = function () {
    return this.first_1 > this.last_1;
  };
  protoOf(IntRange).equals = function (other) {
    var tmp;
    if (other instanceof IntRange) {
      tmp = this.isEmpty_y1axqb_k$() && other.isEmpty_y1axqb_k$() || (this.first_1 === other.first_1 && this.last_1 === other.last_1);
    } else {
      tmp = false;
    }
    return tmp;
  };
  protoOf(IntRange).hashCode = function () {
    return this.isEmpty_y1axqb_k$() ? -1 : imul(31, this.first_1) + this.last_1 | 0;
  };
  protoOf(IntRange).toString = function () {
    return '' + this.first_1 + '..' + this.last_1;
  };
  function IntProgressionIterator(first, last, step) {
    IntIterator.call(this);
    this.step_1 = step;
    this.finalElement_1 = last;
    this.hasNext_1 = this.step_1 > 0 ? first <= last : first >= last;
    this.next_1 = this.hasNext_1 ? first : this.finalElement_1;
  }
  protoOf(IntProgressionIterator).hasNext_bitz1p_k$ = function () {
    return this.hasNext_1;
  };
  protoOf(IntProgressionIterator).nextInt_ujorgc_k$ = function () {
    var value = this.next_1;
    if (value === this.finalElement_1) {
      if (!this.hasNext_1)
        throw NoSuchElementException_init_$Create$();
      this.hasNext_1 = false;
    } else {
      this.next_1 = this.next_1 + this.step_1 | 0;
    }
    return value;
  };
  function Companion_8() {
  }
  protoOf(Companion_8).fromClosedRange_y6bqsv_k$ = function (rangeStart, rangeEnd, step) {
    return new IntProgression(rangeStart, rangeEnd, step);
  };
  var Companion_instance_8;
  function Companion_getInstance_8() {
    return Companion_instance_8;
  }
  function IntProgression(start, endInclusive, step) {
    if (step === 0)
      throw IllegalArgumentException_init_$Create$_0('Step must be non-zero.');
    if (step === -2147483648)
      throw IllegalArgumentException_init_$Create$_0('Step must be greater than Int.MIN_VALUE to avoid overflow on negation.');
    this.first_1 = start;
    this.last_1 = getProgressionLastElement(start, endInclusive, step);
    this.step_1 = step;
  }
  protoOf(IntProgression).iterator_jk1svi_k$ = function () {
    return new IntProgressionIterator(this.first_1, this.last_1, this.step_1);
  };
  protoOf(IntProgression).isEmpty_y1axqb_k$ = function () {
    return this.step_1 > 0 ? this.first_1 > this.last_1 : this.first_1 < this.last_1;
  };
  protoOf(IntProgression).equals = function (other) {
    var tmp;
    if (other instanceof IntProgression) {
      tmp = this.isEmpty_y1axqb_k$() && other.isEmpty_y1axqb_k$() || (this.first_1 === other.first_1 && this.last_1 === other.last_1 && this.step_1 === other.step_1);
    } else {
      tmp = false;
    }
    return tmp;
  };
  protoOf(IntProgression).hashCode = function () {
    return this.isEmpty_y1axqb_k$() ? -1 : imul(31, imul(31, this.first_1) + this.last_1 | 0) + this.step_1 | 0;
  };
  protoOf(IntProgression).toString = function () {
    return this.step_1 > 0 ? '' + this.first_1 + '..' + this.last_1 + ' step ' + this.step_1 : '' + this.first_1 + ' downTo ' + this.last_1 + ' step ' + (-this.step_1 | 0);
  };
  function appendElement(_this__u8e3s4, element, transform) {
    if (!(transform == null)) {
      _this__u8e3s4.append_jgojdo_k$(transform(element));
    } else {
      if (element == null ? true : isCharSequence(element)) {
        _this__u8e3s4.append_jgojdo_k$(element);
      } else {
        if (element instanceof Char) {
          _this__u8e3s4.append_58al37_k$(element.value_1);
        } else {
          _this__u8e3s4.append_jgojdo_k$(toString_0(element));
        }
      }
    }
  }
  function equals_0(_this__u8e3s4, other, ignoreCase) {
    ignoreCase = ignoreCase === VOID ? false : ignoreCase;
    if (_this__u8e3s4 === other)
      return true;
    if (!ignoreCase)
      return false;
    var thisUpper = uppercaseChar(_this__u8e3s4);
    var otherUpper = uppercaseChar(other);
    var tmp;
    if (thisUpper === otherUpper) {
      tmp = true;
    } else {
      // Inline function 'kotlin.text.lowercaseChar' call
      // Inline function 'kotlin.text.lowercase' call
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      var tmp$ret$2 = toString(thisUpper).toLowerCase();
      var tmp_0 = charSequenceGet(tmp$ret$2, 0);
      // Inline function 'kotlin.text.lowercaseChar' call
      // Inline function 'kotlin.text.lowercase' call
      // Inline function 'kotlin.js.unsafeCast' call
      // Inline function 'kotlin.js.asDynamic' call
      var tmp$ret$6 = toString(otherUpper).toLowerCase();
      tmp = tmp_0 === charSequenceGet(tmp$ret$6, 0);
    }
    return tmp;
  }
  function toIntOrNull(_this__u8e3s4) {
    return toIntOrNull_0(_this__u8e3s4, 10);
  }
  function toIntOrNull_0(_this__u8e3s4, radix) {
    checkRadix(radix);
    var length = _this__u8e3s4.length;
    if (length === 0)
      return null;
    var start;
    var isNegative;
    var limit;
    var firstChar = charSequenceGet(_this__u8e3s4, 0);
    if (Char__compareTo_impl_ypi4mb(firstChar, _Char___init__impl__6a9atx(48)) < 0) {
      if (length === 1)
        return null;
      start = 1;
      if (firstChar === _Char___init__impl__6a9atx(45)) {
        isNegative = true;
        limit = -2147483648;
      } else if (firstChar === _Char___init__impl__6a9atx(43)) {
        isNegative = false;
        limit = -2147483647;
      } else
        return null;
    } else {
      start = 0;
      isNegative = false;
      limit = -2147483647;
    }
    var limitForMaxRadix = -59652323;
    var limitBeforeMul = limitForMaxRadix;
    var result = 0;
    var inductionVariable = start;
    if (inductionVariable < length)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var digit = digitOf(charSequenceGet(_this__u8e3s4, i), radix);
        if (digit < 0)
          return null;
        if (result < limitBeforeMul) {
          if (limitBeforeMul === limitForMaxRadix) {
            limitBeforeMul = limit / radix | 0;
            if (result < limitBeforeMul) {
              return null;
            }
          } else {
            return null;
          }
        }
        result = imul(result, radix);
        if (result < (limit + digit | 0))
          return null;
        result = result - digit | 0;
      }
       while (inductionVariable < length);
    return isNegative ? result : -result | 0;
  }
  function split(_this__u8e3s4, delimiters, ignoreCase, limit) {
    ignoreCase = ignoreCase === VOID ? false : ignoreCase;
    limit = limit === VOID ? 0 : limit;
    if (delimiters.length === 1) {
      return split_0(_this__u8e3s4, toString(delimiters[0]), ignoreCase, limit);
    }
    // Inline function 'kotlin.collections.map' call
    var this_0 = asIterable(rangesDelimitedBy(_this__u8e3s4, delimiters, VOID, ignoreCase, limit));
    // Inline function 'kotlin.collections.mapTo' call
    var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
    var tmp0_iterator = this_0.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var item = tmp0_iterator.next_20eer_k$();
      // Inline function 'kotlin.text.split.<anonymous>' call
      var tmp$ret$0 = substring(_this__u8e3s4, item);
      destination.add_utx5q5_k$(tmp$ret$0);
    }
    return destination;
  }
  function split_0(_this__u8e3s4, delimiter, ignoreCase, limit) {
    requireNonNegativeLimit(limit);
    var currentOffset = 0;
    var nextIndex = indexOf_0(_this__u8e3s4, delimiter, currentOffset, ignoreCase);
    if (nextIndex === -1 || limit === 1) {
      return listOf(toString_1(_this__u8e3s4));
    }
    var isLimited = limit > 0;
    var result = ArrayList_init_$Create$_0(isLimited ? coerceAtMost(limit, 10) : 10);
    $l$loop: do {
      // Inline function 'kotlin.text.substring' call
      var startIndex = currentOffset;
      var endIndex = nextIndex;
      var tmp$ret$0 = toString_1(charSequenceSubSequence(_this__u8e3s4, startIndex, endIndex));
      result.add_utx5q5_k$(tmp$ret$0);
      currentOffset = nextIndex + delimiter.length | 0;
      if (isLimited && result.get_size_woubt6_k$() === (limit - 1 | 0))
        break $l$loop;
      nextIndex = indexOf_0(_this__u8e3s4, delimiter, currentOffset, ignoreCase);
    }
     while (!(nextIndex === -1));
    // Inline function 'kotlin.text.substring' call
    var startIndex_0 = currentOffset;
    var endIndex_0 = charSequenceLength(_this__u8e3s4);
    var tmp$ret$1 = toString_1(charSequenceSubSequence(_this__u8e3s4, startIndex_0, endIndex_0));
    result.add_utx5q5_k$(tmp$ret$1);
    return result;
  }
  function substring(_this__u8e3s4, range) {
    return toString_1(charSequenceSubSequence(_this__u8e3s4, range.get_start_iypx6h_k$(), range.get_endInclusive_r07xpi_k$() + 1 | 0));
  }
  function rangesDelimitedBy(_this__u8e3s4, delimiters, startIndex, ignoreCase, limit) {
    startIndex = startIndex === VOID ? 0 : startIndex;
    ignoreCase = ignoreCase === VOID ? false : ignoreCase;
    limit = limit === VOID ? 0 : limit;
    requireNonNegativeLimit(limit);
    return new DelimitedRangesSequence(_this__u8e3s4, startIndex, limit, rangesDelimitedBy$lambda(delimiters, ignoreCase));
  }
  function requireNonNegativeLimit(limit) {
    // Inline function 'kotlin.contracts.contract' call
    var tmp;
    if (!(limit >= 0)) {
      // Inline function 'kotlin.text.requireNonNegativeLimit.<anonymous>' call
      var message = 'Limit must be non-negative, but was ' + limit;
      throw IllegalArgumentException_init_$Create$_0(toString_1(message));
    }
    return tmp;
  }
  function indexOf_0(_this__u8e3s4, string, startIndex, ignoreCase) {
    startIndex = startIndex === VOID ? 0 : startIndex;
    ignoreCase = ignoreCase === VOID ? false : ignoreCase;
    var tmp;
    var tmp_0;
    if (ignoreCase) {
      tmp_0 = true;
    } else {
      tmp_0 = !(typeof _this__u8e3s4 === 'string');
    }
    if (tmp_0) {
      tmp = indexOf_1(_this__u8e3s4, string, startIndex, charSequenceLength(_this__u8e3s4), ignoreCase);
    } else {
      // Inline function 'kotlin.text.nativeIndexOf' call
      // Inline function 'kotlin.js.asDynamic' call
      tmp = _this__u8e3s4.indexOf(string, startIndex);
    }
    return tmp;
  }
  function calcNext_0($this) {
    if ($this.nextSearchIndex_1 < 0) {
      $this.nextState_1 = 0;
      $this.nextItem_1 = null;
    } else {
      var tmp;
      var tmp_0;
      if ($this.this$0__1.limit_1 > 0) {
        $this.counter_1 = $this.counter_1 + 1 | 0;
        tmp_0 = $this.counter_1 >= $this.this$0__1.limit_1;
      } else {
        tmp_0 = false;
      }
      if (tmp_0) {
        tmp = true;
      } else {
        tmp = $this.nextSearchIndex_1 > charSequenceLength($this.this$0__1.input_1);
      }
      if (tmp) {
        $this.nextItem_1 = numberRangeToNumber($this.currentStartIndex_1, get_lastIndex_1($this.this$0__1.input_1));
        $this.nextSearchIndex_1 = -1;
      } else {
        var match = $this.this$0__1.getNextMatch_1($this.this$0__1.input_1, $this.nextSearchIndex_1);
        if (match == null) {
          $this.nextItem_1 = numberRangeToNumber($this.currentStartIndex_1, get_lastIndex_1($this.this$0__1.input_1));
          $this.nextSearchIndex_1 = -1;
        } else {
          var index = match.component1_7eebsc_k$();
          var length = match.component2_7eebsb_k$();
          $this.nextItem_1 = until($this.currentStartIndex_1, index);
          $this.currentStartIndex_1 = index + length | 0;
          $this.nextSearchIndex_1 = $this.currentStartIndex_1 + (length === 0 ? 1 : 0) | 0;
        }
      }
      $this.nextState_1 = 1;
    }
  }
  function DelimitedRangesSequence$iterator$1(this$0) {
    this.this$0__1 = this$0;
    this.nextState_1 = -1;
    this.currentStartIndex_1 = coerceIn(this$0.startIndex_1, 0, charSequenceLength(this$0.input_1));
    this.nextSearchIndex_1 = this.currentStartIndex_1;
    this.nextItem_1 = null;
    this.counter_1 = 0;
  }
  protoOf(DelimitedRangesSequence$iterator$1).next_20eer_k$ = function () {
    if (this.nextState_1 === -1) {
      calcNext_0(this);
    }
    if (this.nextState_1 === 0)
      throw NoSuchElementException_init_$Create$();
    var tmp = this.nextItem_1;
    var result = tmp instanceof IntRange ? tmp : THROW_CCE();
    this.nextItem_1 = null;
    this.nextState_1 = -1;
    return result;
  };
  protoOf(DelimitedRangesSequence$iterator$1).hasNext_bitz1p_k$ = function () {
    if (this.nextState_1 === -1) {
      calcNext_0(this);
    }
    return this.nextState_1 === 1;
  };
  function DelimitedRangesSequence(input, startIndex, limit, getNextMatch) {
    this.input_1 = input;
    this.startIndex_1 = startIndex;
    this.limit_1 = limit;
    this.getNextMatch_1 = getNextMatch;
  }
  protoOf(DelimitedRangesSequence).iterator_jk1svi_k$ = function () {
    return new DelimitedRangesSequence$iterator$1(this);
  };
  function indexOfAny(_this__u8e3s4, chars, startIndex, ignoreCase) {
    startIndex = startIndex === VOID ? 0 : startIndex;
    ignoreCase = ignoreCase === VOID ? false : ignoreCase;
    var tmp;
    if (!ignoreCase && chars.length === 1) {
      tmp = typeof _this__u8e3s4 === 'string';
    } else {
      tmp = false;
    }
    if (tmp) {
      var char = single(chars);
      // Inline function 'kotlin.text.nativeIndexOf' call
      // Inline function 'kotlin.text.nativeIndexOf' call
      var str = toString(char);
      // Inline function 'kotlin.js.asDynamic' call
      return _this__u8e3s4.indexOf(str, startIndex);
    }
    var inductionVariable = coerceAtLeast(startIndex, 0);
    var last = get_lastIndex_1(_this__u8e3s4);
    if (inductionVariable <= last)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var charAtIndex = charSequenceGet(_this__u8e3s4, index);
        var tmp$ret$4;
        $l$block: {
          // Inline function 'kotlin.collections.any' call
          var inductionVariable_0 = 0;
          var last_0 = chars.length;
          while (inductionVariable_0 < last_0) {
            var element = chars[inductionVariable_0];
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            // Inline function 'kotlin.text.indexOfAny.<anonymous>' call
            if (equals_0(element, charAtIndex, ignoreCase)) {
              tmp$ret$4 = true;
              break $l$block;
            }
          }
          tmp$ret$4 = false;
        }
        if (tmp$ret$4)
          return index;
      }
       while (!(index === last));
    return -1;
  }
  function indexOf_1(_this__u8e3s4, other, startIndex, endIndex, ignoreCase, last) {
    last = last === VOID ? false : last;
    var indices = !last ? numberRangeToNumber(coerceAtLeast(startIndex, 0), coerceAtMost(endIndex, charSequenceLength(_this__u8e3s4))) : downTo(coerceAtMost(startIndex, get_lastIndex_1(_this__u8e3s4)), coerceAtLeast(endIndex, 0));
    var tmp;
    if (typeof _this__u8e3s4 === 'string') {
      tmp = typeof other === 'string';
    } else {
      tmp = false;
    }
    if (tmp) {
      var inductionVariable = indices.first_1;
      var last_0 = indices.last_1;
      var step = indices.step_1;
      if (step > 0 && inductionVariable <= last_0 || (step < 0 && last_0 <= inductionVariable))
        do {
          var index = inductionVariable;
          inductionVariable = inductionVariable + step | 0;
          if (regionMatches(other, 0, _this__u8e3s4, index, charSequenceLength(other), ignoreCase))
            return index;
        }
         while (!(index === last_0));
    } else {
      var inductionVariable_0 = indices.first_1;
      var last_1 = indices.last_1;
      var step_0 = indices.step_1;
      if (step_0 > 0 && inductionVariable_0 <= last_1 || (step_0 < 0 && last_1 <= inductionVariable_0))
        do {
          var index_0 = inductionVariable_0;
          inductionVariable_0 = inductionVariable_0 + step_0 | 0;
          if (regionMatchesImpl(other, 0, _this__u8e3s4, index_0, charSequenceLength(other), ignoreCase))
            return index_0;
        }
         while (!(index_0 === last_1));
    }
    return -1;
  }
  function get_lastIndex_1(_this__u8e3s4) {
    return charSequenceLength(_this__u8e3s4) - 1 | 0;
  }
  function regionMatchesImpl(_this__u8e3s4, thisOffset, other, otherOffset, length, ignoreCase) {
    if (otherOffset < 0 || thisOffset < 0 || thisOffset > (charSequenceLength(_this__u8e3s4) - length | 0) || otherOffset > (charSequenceLength(other) - length | 0)) {
      return false;
    }
    var inductionVariable = 0;
    if (inductionVariable < length)
      do {
        var index = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        if (!equals_0(charSequenceGet(_this__u8e3s4, thisOffset + index | 0), charSequenceGet(other, otherOffset + index | 0), ignoreCase))
          return false;
      }
       while (inductionVariable < length);
    return true;
  }
  function rangesDelimitedBy$lambda($delimiters, $ignoreCase) {
    return function ($this$$receiver, currentIndex) {
      // Inline function 'kotlin.let' call
      // Inline function 'kotlin.contracts.contract' call
      // Inline function 'kotlin.text.rangesDelimitedBy.<anonymous>.<anonymous>' call
      var it = indexOfAny($this$$receiver, $delimiters, currentIndex, $ignoreCase);
      return it < 0 ? null : to(it, 1);
    };
  }
  function _Result___init__impl__xyqfz8(value) {
    return value;
  }
  function _Result___get_value__impl__bjfvqg($this) {
    return $this;
  }
  function _Result___get_isFailure__impl__jpiriv($this) {
    var tmp = _Result___get_value__impl__bjfvqg($this);
    return tmp instanceof Failure;
  }
  function Result__exceptionOrNull_impl_p6xea9($this) {
    var tmp;
    if (_Result___get_value__impl__bjfvqg($this) instanceof Failure) {
      tmp = _Result___get_value__impl__bjfvqg($this).exception_1;
    } else {
      tmp = null;
    }
    return tmp;
  }
  function Companion_9() {
  }
  var Companion_instance_9;
  function Companion_getInstance_9() {
    return Companion_instance_9;
  }
  function Failure(exception) {
    this.exception_1 = exception;
  }
  protoOf(Failure).equals = function (other) {
    var tmp;
    if (other instanceof Failure) {
      tmp = equals(this.exception_1, other.exception_1);
    } else {
      tmp = false;
    }
    return tmp;
  };
  protoOf(Failure).hashCode = function () {
    return hashCode(this.exception_1);
  };
  protoOf(Failure).toString = function () {
    return 'Failure(' + this.exception_1.toString() + ')';
  };
  function createFailure(exception) {
    return new Failure(exception);
  }
  function throwOnFailure(_this__u8e3s4) {
    var tmp = _Result___get_value__impl__bjfvqg(_this__u8e3s4);
    if (tmp instanceof Failure)
      throw _Result___get_value__impl__bjfvqg(_this__u8e3s4).exception_1;
  }
  function NotImplementedError(message) {
    message = message === VOID ? 'An operation is not implemented.' : message;
    Error_init_$Init$_0(message, this);
    captureStack(this, NotImplementedError);
  }
  function Triple(first, second, third) {
    this.first_1 = first;
    this.second_1 = second;
    this.third_1 = third;
  }
  protoOf(Triple).toString = function () {
    return '(' + toString_0(this.first_1) + ', ' + toString_0(this.second_1) + ', ' + toString_0(this.third_1) + ')';
  };
  protoOf(Triple).component1_7eebsc_k$ = function () {
    return this.first_1;
  };
  protoOf(Triple).component2_7eebsb_k$ = function () {
    return this.second_1;
  };
  protoOf(Triple).component3_7eebsa_k$ = function () {
    return this.third_1;
  };
  protoOf(Triple).hashCode = function () {
    var result = this.first_1 == null ? 0 : hashCode(this.first_1);
    result = imul(result, 31) + (this.second_1 == null ? 0 : hashCode(this.second_1)) | 0;
    result = imul(result, 31) + (this.third_1 == null ? 0 : hashCode(this.third_1)) | 0;
    return result;
  };
  protoOf(Triple).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof Triple))
      return false;
    var tmp0_other_with_cast = other instanceof Triple ? other : THROW_CCE();
    if (!equals(this.first_1, tmp0_other_with_cast.first_1))
      return false;
    if (!equals(this.second_1, tmp0_other_with_cast.second_1))
      return false;
    if (!equals(this.third_1, tmp0_other_with_cast.third_1))
      return false;
    return true;
  };
  function Pair(first, second) {
    this.first_1 = first;
    this.second_1 = second;
  }
  protoOf(Pair).toString = function () {
    return '(' + toString_0(this.first_1) + ', ' + toString_0(this.second_1) + ')';
  };
  protoOf(Pair).component1_7eebsc_k$ = function () {
    return this.first_1;
  };
  protoOf(Pair).component2_7eebsb_k$ = function () {
    return this.second_1;
  };
  protoOf(Pair).hashCode = function () {
    var result = this.first_1 == null ? 0 : hashCode(this.first_1);
    result = imul(result, 31) + (this.second_1 == null ? 0 : hashCode(this.second_1)) | 0;
    return result;
  };
  protoOf(Pair).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof Pair))
      return false;
    var tmp0_other_with_cast = other instanceof Pair ? other : THROW_CCE();
    if (!equals(this.first_1, tmp0_other_with_cast.first_1))
      return false;
    if (!equals(this.second_1, tmp0_other_with_cast.second_1))
      return false;
    return true;
  };
  function to(_this__u8e3s4, that) {
    return new Pair(_this__u8e3s4, that);
  }
  function _UShort___init__impl__jigrne(data) {
    return data;
  }
  function _UShort___get_data__impl__g0245($this) {
    return $this;
  }
  function EvaluationWeights(possession, advance, support, shot) {
    possession = possession === VOID ? 3200 : possession;
    advance = advance === VOID ? 170 : advance;
    support = support === VOID ? 100 : support;
    shot = shot === VOID ? 9000 : shot;
    this.possession_1 = possession;
    this.advance_1 = advance;
    this.support_1 = support;
    this.shot_1 = shot;
  }
  protoOf(EvaluationWeights).toString = function () {
    return 'EvaluationWeights(possession=' + this.possession_1 + ', advance=' + this.advance_1 + ', support=' + this.support_1 + ', shot=' + this.shot_1 + ')';
  };
  protoOf(EvaluationWeights).hashCode = function () {
    var result = this.possession_1;
    result = imul(result, 31) + this.advance_1 | 0;
    result = imul(result, 31) + this.support_1 | 0;
    result = imul(result, 31) + this.shot_1 | 0;
    return result;
  };
  protoOf(EvaluationWeights).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof EvaluationWeights))
      return false;
    var tmp0_other_with_cast = other instanceof EvaluationWeights ? other : THROW_CCE();
    if (!(this.possession_1 === tmp0_other_with_cast.possession_1))
      return false;
    if (!(this.advance_1 === tmp0_other_with_cast.advance_1))
      return false;
    if (!(this.support_1 === tmp0_other_with_cast.support_1))
      return false;
    if (!(this.shot_1 === tmp0_other_with_cast.shot_1))
      return false;
    return true;
  };
  function StrategicChessballAi(side, aggressiveLayout, random, fastMode, weights) {
    aggressiveLayout = aggressiveLayout === VOID ? false : aggressiveLayout;
    random = random === VOID ? Default_getInstance() : random;
    fastMode = fastMode === VOID ? false : fastMode;
    weights = weights === VOID ? new EvaluationWeights() : weights;
    this.side_1 = side;
    this.aggressiveLayout_1 = aggressiveLayout;
    this.random_1 = random;
    this.engine_1 = new CppSoftwareAiPort(this.side_1, this.aggressiveLayout_1, this.random_1, fastMode, weights);
    this.fastMode_1 = fastMode;
  }
  protoOf(StrategicChessballAi).chooseAction_pw5u4y_k$ = function (state) {
    return this.engine_1.chooseAction_pw5u4y_k$(state);
  };
  function chooseLayout($this, state) {
    if (!layoutSide(state.board_1).equals($this.realSide_1))
      return null;
    var board = toMatrix($this, state.board_1);
    var tmp;
    if ($this.realSide_1.equals(Side_BLACK_getInstance())) {
      tmp = listOf_0([new Triple(10, 9, 11), new Triple(10, 3, 8), new Triple(10, 4, 8), new Triple(10, 7, 10), new Triple(10, 8, 10), new Triple(10, 5, 9), new Triple(10, 6, 9), new Triple(10, 10, 12)]);
    } else {
      tmp = listOf_0([new Triple(9, 9, 6), new Triple(9, 3, 3), new Triple(9, 4, 3), new Triple(9, 7, 5), new Triple(9, 8, 5), new Triple(9, 5, 4), new Triple(9, 6, 4), new Triple(9, 10, 7)]);
    }
    var sources = tmp;
    var _iterator__ex2g4s = sources.iterator_jk1svi_k$();
    $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var _destruct__k2r9zo = _iterator__ex2g4s.next_20eer_k$();
      var sr = _destruct__k2r9zo.component1_7eebsc_k$();
      var sc = _destruct__k2r9zo.component2_7eebsb_k$();
      var piece = _destruct__k2r9zo.component3_7eebsa_k$();
      if (!(board[sr][sc] === piece))
        continue $l$loop;
      var tmp_0;
      if ($this.realSide_1.equals(Side_BLACK_getInstance())) {
        tmp_0 = chooseBlackLayoutCell($this, board, piece, sc, $this.aggressiveLayout_1 ? LayoutProfile_OFFENSIVE_getInstance() : LayoutProfile_DEFENSIVE_getInstance());
      } else {
        tmp_0 = chooseWhiteAutoLayoutCell($this, board, piece, sc);
      }
      var target = tmp_0;
      if (!(target == null)) {
        var action = new Layout(new Position(sr, sc), new Position(target.r_1, target.c_1));
        if (ChessballRules_instance.apply_drv72p_k$(state, action).get_accepted_3q6ttc_k$())
          return action;
      }
    }
    // Inline function 'kotlin.collections.mapNotNull' call
    // Inline function 'kotlin.collections.mapNotNullTo' call
    var this_0 = legalLayouts($this, state);
    var destination = ArrayList_init_$Create$();
    // Inline function 'kotlin.collections.forEach' call
    var tmp0_iterator = this_0.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var element = tmp0_iterator.next_20eer_k$();
      // Inline function 'kotlin.collections.mapNotNullTo.<anonymous>' call
      var tmp$ret$0;
      $l$block: {
        // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.chooseLayout.<anonymous>' call
        var tmp0_elvis_lhs = state.board_1.get_vahm3r_k$(element.from_1).piece_1;
        var tmp_1;
        if (tmp0_elvis_lhs == null) {
          tmp$ret$0 = null;
          break $l$block;
        } else {
          tmp_1 = tmp0_elvis_lhs;
        }
        var piece_0 = tmp_1;
        var tmp_2;
        if ($this.realSide_1.equals(Side_BLACK_getInstance())) {
          tmp_2 = blackLayoutScore($this, board, valueForPiece($this, piece_0), element.from_1.col_1, element.to_1.row_1, element.to_1.col_1, LayoutProfile_DEFENSIVE_getInstance());
        } else {
          tmp_2 = whiteAutoLayoutScore($this, board, valueForPiece($this, piece_0), element.from_1.col_1, element.to_1.row_1, element.to_1.col_1);
        }
        var score = tmp_2;
        tmp$ret$0 = to(element, score);
      }
      var tmp0_safe_receiver = tmp$ret$0;
      if (tmp0_safe_receiver == null)
        null;
      else {
        // Inline function 'kotlin.let' call
        // Inline function 'kotlin.contracts.contract' call
        destination.add_utx5q5_k$(tmp0_safe_receiver);
      }
    }
    return chooseNearBest($this, destination, 18);
  }
  function chooseBallPlacement($this, state) {
    if (!$this.realSide_1.equals(Side_BLACK_getInstance()))
      return null;
    var board = toMatrix($this, state.board_1);
    var analysis = preparingAnalyzeChessboard($this, board);
    var preferred = analysis.minCell_1;
    if (!(preferred == null)) {
      var action = new PlaceBall(new Position(preferred.r_1, preferred.c_1));
      if (ChessballRules_instance.apply_drv72p_k$(state, action).get_accepted_3q6ttc_k$())
        return action;
    }
    var tmp = state.board_1.positions_s8dgfe_k$();
    var tmp_0 = map(tmp, CppSoftwareAiPort$chooseBallPlacement$lambda);
    var tmp_1 = filter(tmp_0, CppSoftwareAiPort$chooseBallPlacement$lambda_0(state));
    var fallback = toList_1(map(tmp_1, CppSoftwareAiPort$chooseBallPlacement$lambda_1($this, state)));
    return chooseNearBest($this, fallback, 2);
  }
  function choosePlayAction($this, state) {
    var useMirror = $this.realSide_1.equals(Side_WHITE_getInstance());
    var board = normalizedBoardForMemory($this, state.board_1);
    var aiTurns = normalizedTurnsForMemory($this, state.turns_1);
    var tmp0_safe_receiver = ChessballRules_instance.kingCatchPositions_g7aysv_k$(state, $this.realSide_1);
    var source = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.second_1;
    if (!(source == null)) {
      var catch_0 = new Catch($this.realSide_1);
      var caught = ChessballRules_instance.apply_drv72p_k$(state, catch_0).state_1;
      var after = normalizedBoardForMemory($this, caught.board_1);
      var tmp1_safe_receiver = state.board_1.get_vahm3r_k$(source).piece_1;
      var teammate = equals(tmp1_safe_receiver == null ? null : tmp1_safe_receiver.side_1, $this.realSide_1);
      if (!equals(caught.winner_1, $this.realSide_1.get_opponent_ywvw0q_k$()) && (!teammate || (!hasDirectGoalKick($this, board, true, aiTurns) && repeatedPositionPenalty($this, after, aiTurns) === 0))) {
        rememberPosition($this, board, aiTurns);
        rememberPosition($this, after, aiTurns);
        return catch_0;
      }
    }
    if (!ChessballRules_instance.activeSide_uiw03i_k$(state).equals($this.realSide_1))
      return null;
    rememberPosition($this, board, aiTurns);
    var tmp2_elvis_lhs = chooseBlackSearchAction($this, board, aiTurns);
    var tmp;
    if (tmp2_elvis_lhs == null) {
      return fallbackLegal($this, state);
    } else {
      tmp = tmp2_elvis_lhs;
    }
    var selected = tmp;
    var action = useMirror ? toAction(mirrorBack(selected, $this), $this) : toAction(selected, $this);
    var result = ChessballRules_instance.apply_drv72p_k$(state, action);
    var tmp_0;
    if (result.get_accepted_3q6ttc_k$() && !equals(result.state_1.winner_1, $this.realSide_1.get_opponent_ywvw0q_k$())) {
      rememberExecutedKick($this, toMatrix($this, state.board_1), useMirror ? mirrorBack(selected, $this) : selected);
      var after_0 = copyOfMatrix(board, $this);
      applySearchMove($this, after_0, selected);
      rememberPosition($this, after_0, turnsAfterSearchMove($this, aiTurns, selected));
      tmp_0 = action;
    } else {
      tmp_0 = fallbackLegal($this, state);
    }
    return tmp_0;
  }
  function chooseBlackSearchAction($this, board, turns) {
    var holder = findSideBallPiece($this, board, true);
    if (!(holder == null)) {
      var tmp0_safe_receiver = directGoalKick($this, board, true, turns);
      if (tmp0_safe_receiver == null)
        null;
      else {
        // Inline function 'kotlin.let' call
        // Inline function 'kotlin.contracts.contract' call
        return tmp0_safe_receiver;
      }
      var kick = findBestSearchKickForBlack($this, board, turns);
      var canCarry = sideHasMoveStepRemaining($this, true, turns);
      if (canCarry) {
        var carry = findBestCarryMoveForBlack($this, board, turns);
        if (!(carry == null) && (kick == null || carry.score_1 > (kick.score_1 - 8000 | 0))) {
          var tmp;
          if (!(kick == null) && abs(carry.score_1 - kick.score_1 | 0) <= 8000) {
            var tmp1_elvis_lhs = chooseNearBest($this, listOf_0([to(carry, carry.score_1), to(kick, kick.score_1)]), 8000);
            tmp = tmp1_elvis_lhs == null ? carry : tmp1_elvis_lhs;
          } else {
            tmp = carry;
          }
          return tmp;
        }
      }
      return kick == null ? emergencyKick($this, board, holder, turns) : kick;
    }
    if (!sideHasMoveStepRemaining($this, true, turns))
      return null;
    return findBestSearchMoveForBlack($this, board, turns);
  }
  function fallbackLegal($this, state) {
    // Inline function 'kotlin.collections.map' call
    var this_0 = ChessballRules_instance.legalActionsForSide_8ug0u1_k$(state, $this.realSide_1);
    // Inline function 'kotlin.collections.mapTo' call
    var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
    var tmp0_iterator = this_0.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var item = tmp0_iterator.next_20eer_k$();
      // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.fallbackLegal.<anonymous>' call
      var result = ChessballRules_instance.apply_drv72p_k$(state, item);
      var tmp;
      if (result.state_1.phase_1.equals(GamePhase_FINISHED_getInstance())) {
        var tmp0_subject = result.state_1.winner_1;
        tmp = equals(tmp0_subject, $this.realSide_1) ? 10000000 : tmp0_subject == null ? 0 : -10000000;
      } else {
        var resultBoard = normalizedBoardForMemory($this, result.state_1.board_1);
        tmp = evaluatePosition($this, toMatrix($this, result.state_1.board_1), $this.realSide_1.equals(Side_BLACK_getInstance()), result.state_1.turns_1) - repeatedPositionPenalty($this, resultBoard, normalizedTurnsForMemory($this, result.state_1.turns_1)) | 0;
      }
      var tmp$ret$0 = to(item, tmp);
      destination.add_utx5q5_k$(tmp$ret$0);
    }
    return chooseNearBest($this, destination, 1200);
  }
  function legalLayouts($this, state) {
    var tmp = state.board_1.positions_s8dgfe_k$();
    var tmp_0 = filter(tmp, CppSoftwareAiPort$legalLayouts$lambda(state, $this));
    return toList_1(flatMap(tmp_0, CppSoftwareAiPort$legalLayouts$lambda_0(state)));
  }
  function rememberExecutedKick($this, board, move) {
    if (!move.type_1.equals(MoveType_KICK_getInstance()) || move.sr_1 < 0 || move.er_1 < 0)
      return Unit_instance;
    var target = board[move.er_1][move.ec_1];
    var ownPass = isBlackPiece($this, target);
    var cycle = ownPassWouldRepeatChain($this, board, move);
    var fromPiece = stripBall($this, board[move.sr_1][move.sc_1]);
    var toPiece = stripBall($this, target);
    $this.memory_1.fromR_1 = move.sr_1;
    $this.memory_1.fromC_1 = move.sc_1;
    $this.memory_1.toR_1 = move.er_1;
    $this.memory_1.toC_1 = move.ec_1;
    $this.memory_1.consecutiveOwnPasses_1 = ownPass ? $this.memory_1.consecutiveOwnPasses_1 + 1 | 0 : 0;
    if (ownPass) {
      rememberOwnPass($this, move.sr_1, move.sc_1, move.er_1, move.ec_1, fromPiece, toPiece, cycle);
    } else {
      clearOwnPassChainMemory($this);
    }
  }
  function rememberOwnPass($this, fromR, fromC, toR, toC, fromPiece, toPiece, cycle) {
    var inductionVariable = 5;
    if (1 <= inductionVariable)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + -1 | 0;
        $this.memory_1.recentOwnPassFromR_1[i] = $this.memory_1.recentOwnPassFromR_1[i - 1 | 0];
        $this.memory_1.recentOwnPassFromC_1[i] = $this.memory_1.recentOwnPassFromC_1[i - 1 | 0];
        $this.memory_1.recentOwnPassToR_1[i] = $this.memory_1.recentOwnPassToR_1[i - 1 | 0];
        $this.memory_1.recentOwnPassToC_1[i] = $this.memory_1.recentOwnPassToC_1[i - 1 | 0];
        $this.memory_1.recentOwnPassFromPiece_1[i] = $this.memory_1.recentOwnPassFromPiece_1[i - 1 | 0];
        $this.memory_1.recentOwnPassToPiece_1[i] = $this.memory_1.recentOwnPassToPiece_1[i - 1 | 0];
      }
       while (1 <= inductionVariable);
    $this.memory_1.recentOwnPassFromR_1[0] = fromR;
    $this.memory_1.recentOwnPassFromC_1[0] = fromC;
    $this.memory_1.recentOwnPassToR_1[0] = toR;
    $this.memory_1.recentOwnPassToC_1[0] = toC;
    $this.memory_1.recentOwnPassFromPiece_1[0] = fromPiece;
    $this.memory_1.recentOwnPassToPiece_1[0] = toPiece;
    var tmp = $this.memory_1;
    // Inline function 'kotlin.math.min' call
    var a = $this.memory_1.recentOwnPassCount_1 + 1 | 0;
    tmp.recentOwnPassCount_1 = Math.min(a, 6);
    var tmp_0 = $this.memory_1;
    var tmp_1;
    if (cycle) {
      // Inline function 'kotlin.math.min' call
      var a_0 = $this.memory_1.generalPassCycleCount_1 + 1 | 0;
      tmp_1 = Math.min(a_0, 8);
    } else {
      // Inline function 'kotlin.math.max' call
      var a_1 = $this.memory_1.generalPassCycleCount_1 - 1 | 0;
      tmp_1 = Math.max(a_1, 0);
    }
    tmp_0.generalPassCycleCount_1 = tmp_1;
  }
  function clearOwnPassChainMemory($this) {
    fill($this.memory_1.recentOwnPassFromR_1, -1);
    fill($this.memory_1.recentOwnPassFromC_1, -1);
    fill($this.memory_1.recentOwnPassToR_1, -1);
    fill($this.memory_1.recentOwnPassToC_1, -1);
    fill($this.memory_1.recentOwnPassFromPiece_1, -1);
    fill($this.memory_1.recentOwnPassToPiece_1, -1);
    $this.memory_1.recentOwnPassCount_1 = 0;
    $this.memory_1.generalPassCycleCount_1 = 0;
  }
  function findBestSearchMoveForBlack($this, board, turns) {
    var moves = generateSideMoves($this, board, true, turns);
    // Inline function 'kotlin.collections.mutableListOf' call
    var scored = ArrayList_init_$Create$();
    var _iterator__ex2g4s = moves.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var move = _iterator__ex2g4s.next_20eer_k$();
      var after = copyOfMatrix(board, $this);
      applySearchMove($this, after, move);
      var nextTurns = turnsAfterSearchMove($this, turns, move);
      var nextBlackToMove = blackActiveForSearch($this, after, nextTurns);
      var reply = searchPosition($this, after, nextBlackToMove, nextTurns, rootSearchDepth($this), -536870912, 536870911);
      if (moveCollectsBall($this, board, move))
        reply = reply + (bestImmediateKickPlanScore($this, after, true, nextTurns) / 2 | 0) | 0;
      var finalScore = reply + move.score_1 | 0;
      var ball = findBallInfo($this, board);
      if (!moveCollectsBall($this, board, move) && !kingCanStealAfterMove($this, move, ball)) {
        var progress = forwardProgressForSide($this, true, move.sc_1, move.ec_1);
        if (!ball.blackHas_1 && progress > 0)
          finalScore = finalScore - imul(progress, 1200) | 0;
      }
      finalScore = finalScore - repeatedPositionPenalty($this, after, nextTurns) | 0;
      // Inline function 'kotlin.collections.plusAssign' call
      var element = to(move.copy$default_e79q0j_k$(VOID, VOID, VOID, VOID, VOID, VOID, finalScore), finalScore);
      scored.add_utx5q5_k$(element);
    }
    var tmp$ret$1;
    $l$block: {
      // Inline function 'kotlin.collections.maxOfOrNull' call
      var iterator = scored.iterator_jk1svi_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$1 = null;
        break $l$block;
      }
      // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.findBestSearchMoveForBlack.<anonymous>' call
      var maxValue = iterator.next_20eer_k$().second_1;
      while (iterator.hasNext_bitz1p_k$()) {
        // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.findBestSearchMoveForBlack.<anonymous>' call
        var v = iterator.next_20eer_k$().second_1;
        if (compareTo(maxValue, v) < 0) {
          maxValue = v;
        }
      }
      tmp$ret$1 = maxValue;
    }
    var tmp0_elvis_lhs = tmp$ret$1;
    var tmp1_safe_receiver = chooseNearBest($this, scored, searchVarietyWindow($this, tmp0_elvis_lhs == null ? 0 : tmp0_elvis_lhs));
    var tmp;
    if (tmp1_safe_receiver == null) {
      tmp = null;
    } else {
      // Inline function 'kotlin.takeIf' call
      // Inline function 'kotlin.contracts.contract' call
      var tmp_0;
      // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.findBestSearchMoveForBlack.<anonymous>' call
      if (tmp1_safe_receiver.sr_1 >= 0) {
        tmp_0 = tmp1_safe_receiver;
      } else {
        tmp_0 = null;
      }
      tmp = tmp_0;
    }
    return tmp;
  }
  function findBestSearchKickForBlack($this, board, turns) {
    var moves = generateSideMoves($this, board, true, turns);
    // Inline function 'kotlin.collections.mutableListOf' call
    var scored = ArrayList_init_$Create$();
    var _iterator__ex2g4s = moves.iterator_jk1svi_k$();
    $l$loop: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var move = _iterator__ex2g4s.next_20eer_k$();
      if (!move.type_1.equals(MoveType_KICK_getInstance()))
        continue $l$loop;
      var after = copyOfMatrix(board, $this);
      applySearchMove($this, after, move);
      var nextTurns = turnsAfterSearchMove($this, turns, move);
      var nextBlackToMove = blackActiveForSearch($this, after, nextTurns);
      var finalScore = ((searchPosition($this, after, nextBlackToMove, nextTurns, rootSearchDepth($this), -536870912, 536870911) + move.score_1 | 0) - blackKickMemoryPenalty($this, board, move, turns) | 0) - repeatedPositionPenalty($this, after, nextTurns) | 0;
      // Inline function 'kotlin.collections.plusAssign' call
      var element = to(move.copy$default_e79q0j_k$(VOID, VOID, VOID, VOID, VOID, VOID, finalScore), finalScore);
      scored.add_utx5q5_k$(element);
    }
    var tmp$ret$1;
    $l$block: {
      // Inline function 'kotlin.collections.maxOfOrNull' call
      var iterator = scored.iterator_jk1svi_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$1 = null;
        break $l$block;
      }
      // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.findBestSearchKickForBlack.<anonymous>' call
      var maxValue = iterator.next_20eer_k$().second_1;
      while (iterator.hasNext_bitz1p_k$()) {
        // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.findBestSearchKickForBlack.<anonymous>' call
        var v = iterator.next_20eer_k$().second_1;
        if (compareTo(maxValue, v) < 0) {
          maxValue = v;
        }
      }
      tmp$ret$1 = maxValue;
    }
    var tmp0_elvis_lhs = tmp$ret$1;
    var tmp1_safe_receiver = chooseNearBest($this, scored, searchVarietyWindow($this, tmp0_elvis_lhs == null ? 0 : tmp0_elvis_lhs));
    var tmp;
    if (tmp1_safe_receiver == null) {
      tmp = null;
    } else {
      // Inline function 'kotlin.takeIf' call
      // Inline function 'kotlin.contracts.contract' call
      var tmp_0;
      // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.findBestSearchKickForBlack.<anonymous>' call
      if (tmp1_safe_receiver.sr_1 >= 0) {
        tmp_0 = tmp1_safe_receiver;
      } else {
        tmp_0 = null;
      }
      tmp = tmp_0;
    }
    return tmp;
  }
  function findBestCarryMoveForBlack($this, board, turns) {
    // Inline function 'kotlin.collections.mutableListOf' call
    var scored = ArrayList_init_$Create$();
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var sr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop: do {
            var sc = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = board[sr][sc];
            if (!isBlackBallPiece($this, value))
              continue $l$loop;
            var base = stripBall($this, value);
            var inductionVariable_1 = 0;
            if (inductionVariable_1 < 9)
              do {
                var er = inductionVariable_1;
                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                var inductionVariable_2 = 1;
                if (inductionVariable_2 < 13)
                  $l$loop_0: do {
                    var ec = inductionVariable_2;
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    if (sr === er && sc === ec || !canSideMove($this, board, true, value, sr, sc, er, ec, turns))
                      continue $l$loop_0;
                    var move = new SearchMove(MoveType_MOVE_getInstance(), sr, sc, er, ec, base, 0);
                    var after = copyOfMatrix(board, $this);
                    applySearchMove($this, after, move);
                    var nextTurns = turnsAfterSearchMove($this, turns, move);
                    var nextBlackToMove = blackActiveForSearch($this, after, nextTurns);
                    var tmp = heldBallMovePlanScore($this, board, true, move, turns) + (searchPosition($this, after, nextBlackToMove, nextTurns, carrySearchDepth($this), -536870912, 536870911) / 3 | 0) | 0;
                    // Inline function 'kotlin.math.max' call
                    var b = forwardProgressForSide($this, true, sc, ec);
                    var tmp$ret$1 = Math.max(0, b);
                    var score = (tmp + imul(tmp$ret$1, 350) | 0) - repeatedPositionPenalty($this, after, nextTurns) | 0;
                    // Inline function 'kotlin.collections.plusAssign' call
                    var element = to(move.copy$default_e79q0j_k$(VOID, VOID, VOID, VOID, VOID, VOID, score), score);
                    scored.add_utx5q5_k$(element);
                  }
                   while (inductionVariable_2 < 13);
              }
               while (inductionVariable_1 < 9);
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    var tmp$ret$2;
    $l$block: {
      // Inline function 'kotlin.collections.maxOfOrNull' call
      var iterator = scored.iterator_jk1svi_k$();
      if (!iterator.hasNext_bitz1p_k$()) {
        tmp$ret$2 = null;
        break $l$block;
      }
      // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.findBestCarryMoveForBlack.<anonymous>' call
      var maxValue = iterator.next_20eer_k$().second_1;
      while (iterator.hasNext_bitz1p_k$()) {
        // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.findBestCarryMoveForBlack.<anonymous>' call
        var v = iterator.next_20eer_k$().second_1;
        if (compareTo(maxValue, v) < 0) {
          maxValue = v;
        }
      }
      tmp$ret$2 = maxValue;
    }
    var tmp0_elvis_lhs = tmp$ret$2;
    var tmp1_safe_receiver = chooseNearBest($this, scored, searchVarietyWindow($this, tmp0_elvis_lhs == null ? 0 : tmp0_elvis_lhs));
    var tmp_0;
    if (tmp1_safe_receiver == null) {
      tmp_0 = null;
    } else {
      // Inline function 'kotlin.takeIf' call
      // Inline function 'kotlin.contracts.contract' call
      var tmp_1;
      // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.findBestCarryMoveForBlack.<anonymous>' call
      if (tmp1_safe_receiver.sr_1 >= 0) {
        tmp_1 = tmp1_safe_receiver;
      } else {
        tmp_1 = null;
      }
      tmp_0 = tmp_1;
    }
    return tmp_0;
  }
  function searchPosition($this, board, blackToMove, turns, depth, alphaIn, betaIn) {
    if (depth <= 0)
      return evaluatePositionForBlack($this, board, turns);
    var moves = generateSideMoves($this, board, blackToMove, turns);
    if (moves.isEmpty_y1axqb_k$())
      return evaluatePositionForBlack($this, board, turns);
    // Inline function 'kotlin.math.min' call
    var a = searchMoveLimit($this, depth);
    var b = moves.get_size_woubt6_k$();
    var moveLimit = Math.min(a, b);
    var alpha = alphaIn;
    var beta = betaIn;
    if (blackToMove) {
      var best = -536870912;
      var inductionVariable = 0;
      if (inductionVariable < moveLimit)
        $l$loop: do {
          var i = inductionVariable;
          inductionVariable = inductionVariable + 1 | 0;
          var next = copyOfMatrix(board, $this);
          applySearchMove($this, next, moves.get_c1px32_k$(i));
          var nextTurns = turnsAfterSearchMove($this, turns, moves.get_c1px32_k$(i));
          var score = searchPosition($this, next, blackActiveForSearch($this, next, nextTurns), nextTurns, depth - 1 | 0, alpha, beta) + (moves.get_c1px32_k$(i).score_1 / 6 | 0) | 0;
          // Inline function 'kotlin.math.max' call
          var a_0 = best;
          best = Math.max(a_0, score);
          // Inline function 'kotlin.math.max' call
          var a_1 = alpha;
          var b_0 = best;
          alpha = Math.max(a_1, b_0);
          if (beta <= alpha)
            break $l$loop;
        }
         while (inductionVariable < moveLimit);
      return best;
    }
    var best_0 = 536870911;
    var inductionVariable_0 = 0;
    if (inductionVariable_0 < moveLimit)
      $l$loop_0: do {
        var i_0 = inductionVariable_0;
        inductionVariable_0 = inductionVariable_0 + 1 | 0;
        var next_0 = copyOfMatrix(board, $this);
        applySearchMove($this, next_0, moves.get_c1px32_k$(i_0));
        var nextTurns_0 = turnsAfterSearchMove($this, turns, moves.get_c1px32_k$(i_0));
        var score_0 = searchPosition($this, next_0, blackActiveForSearch($this, next_0, nextTurns_0), nextTurns_0, depth - 1 | 0, alpha, beta) - (moves.get_c1px32_k$(i_0).score_1 / 6 | 0) | 0;
        // Inline function 'kotlin.math.min' call
        var a_2 = best_0;
        best_0 = Math.min(a_2, score_0);
        // Inline function 'kotlin.math.min' call
        var a_3 = beta;
        var b_1 = best_0;
        beta = Math.min(a_3, b_1);
        if (beta <= alpha)
          break $l$loop_0;
      }
       while (inductionVariable_0 < moveLimit);
    return best_0;
  }
  function generateSideMoves($this, board, blackSide, turns) {
    // Inline function 'kotlin.collections.mutableListOf' call
    var moves = ArrayList_init_$Create$();
    var ball = findBallInfo($this, board);
    var hasImmediateBallGain = sideHasImmediateBallGain($this, board, blackSide, turns);
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var sr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop: do {
            var sc = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = board[sr][sc];
            if (blackSide && !(isBlackPiece($this, value) || isBlackBallPiece($this, value)) || (!blackSide && !(isWhitePiece($this, value) || isWhiteBallPiece($this, value))))
              continue $l$loop;
            var inductionVariable_1 = 0;
            if (inductionVariable_1 < 9)
              do {
                var er = inductionVariable_1;
                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                var inductionVariable_2 = 1;
                if (inductionVariable_2 < 13)
                  $l$loop_2: do {
                    var ec = inductionVariable_2;
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    if (sr === er && sc === ec)
                      continue $l$loop_2;
                    if (!canSideMove($this, board, blackSide, value, sr, sc, er, ec, turns))
                      continue $l$loop_2;
                    var candidate = new SearchMove(MoveType_MOVE_getInstance(), sr, sc, er, ec, stripBall($this, value), 0);
                    var collectsBall = moveCollectsBall($this, board, candidate);
                    var kingStealSetup = kingCanStealAfterMove($this, candidate, ball);
                    if (hasImmediateBallGain && !collectsBall && !kingStealSetup)
                      continue $l$loop_2;
                    var urgency = 0;
                    if (collectsBall) {
                      urgency = urgency + (78000 + pickupContinuationScore($this, board, blackSide, candidate, turns) | 0) | 0;
                      urgency = urgency + (movePassesThroughBall($this, board, candidate) ? 26000 : 18000) | 0;
                    }
                    if (kingStealSetup) {
                      var tmp = urgency;
                      // Inline function 'kotlin.math.max' call
                      var b = forwardProgressForSide($this, blackSide, sc, ec);
                      var tmp$ret$1 = Math.max(0, b);
                      urgency = tmp + (60000 + imul(tmp$ret$1, 400) | 0) | 0;
                    }
                    if (blackSide && ball.blackHas_1 || (!blackSide && ball.whiteHas_1)) {
                      urgency = urgency + passSupportScore($this, er, ec, ball, blackSide) | 0;
                    } else if (blackSide && ball.whiteHas_1 || (!blackSide && ball.blackHas_1)) {
                      var tmp_0 = urgency;
                      // Inline function 'kotlin.math.max' call
                      var b_0 = 10 - manhattan($this, er, ec, ball.row_1, ball.col_1) | 0;
                      var tmp$ret$2 = Math.max(0, b_0);
                      urgency = tmp_0 + imul(tmp$ret$2, 80) | 0;
                      if (blackSide)
                        urgency = urgency + blackGoalShieldScore($this, er, ec, ball) | 0;
                    } else {
                      var tmp_1 = urgency;
                      // Inline function 'kotlin.math.max' call
                      var b_1 = 10 - manhattan($this, er, ec, ball.row_1, ball.col_1) | 0;
                      var tmp$ret$3 = Math.max(0, b_1);
                      urgency = tmp_1 + imul(tmp$ret$3, 90) | 0;
                      if (3 <= er ? er <= 5 : false)
                        urgency = urgency + 40 | 0;
                    }
                    var base = stripBall($this, value);
                    if ((base === 11 || base === 6) && isAdjacentEight($this, er, ec, ball.row_1, ball.col_1))
                      urgency = urgency + 15000 | 0;
                    var makeWay = makeWayPlanScore($this, board, blackSide, candidate, turns, hasImmediateBallGain);
                    if (makeWay > 0)
                      urgency = urgency + makeWay | 0;
                    if (!collectsBall && !kingStealSetup) {
                      var progress = forwardProgressForSide($this, blackSide, sc, ec);
                      if ((blackSide && !ball.blackHas_1 || (!blackSide && !ball.whiteHas_1)) && progress > 0) {
                        urgency = urgency - (makeWay > 0 ? imul(progress, 120) : imul(progress, 650)) | 0;
                      }
                    }
                    // Inline function 'kotlin.collections.plusAssign' call
                    var element = candidate.copy$default_e79q0j_k$(VOID, VOID, VOID, VOID, VOID, VOID, urgency);
                    moves.add_utx5q5_k$(element);
                  }
                   while (inductionVariable_2 < 13);
              }
               while (inductionVariable_1 < 9);
            if (blackSide && isBlackBallPiece($this, value) || (!blackSide && isWhiteBallPiece($this, value))) {
              var inductionVariable_3 = 0;
              if (inductionVariable_3 < 9)
                do {
                  var er_0 = inductionVariable_3;
                  inductionVariable_3 = inductionVariable_3 + 1 | 0;
                  var inductionVariable_4 = 0;
                  if (inductionVariable_4 < 14)
                    $l$loop_6: do {
                      var ec_0 = inductionVariable_4;
                      inductionVariable_4 = inductionVariable_4 + 1 | 0;
                      if (sr === er_0 && sc === ec_0)
                        continue $l$loop_6;
                      if (!canSideKick($this, board, blackSide, value, sr, sc, er_0, ec_0, turns))
                        continue $l$loop_6;
                      if (blackSide && sr === $this.memory_1.toR_1 && sc === $this.memory_1.toC_1 && er_0 === $this.memory_1.fromR_1 && ec_0 === $this.memory_1.fromC_1)
                        continue $l$loop_6;
                      var target = board[er_0][ec_0];
                      var kick = new SearchMove(MoveType_KICK_getInstance(), sr, sc, er_0, ec_0, stripBall($this, value), 0);
                      if (kingAdjacentEmptySelfRecaptureRisk($this, board, blackSide, kick, turns))
                        continue $l$loop_6;
                      var progress_0 = forwardProgressForSide($this, blackSide, sc, ec_0);
                      var goalShot = isGoalShot($this, blackSide, target);
                      var urgency_0 = 1000;
                      var kingSelfRelay = !goalShot && kickIsKingSelfRelay($this, board, blackSide, kick);
                      var kingZoneSpaceScore = kingSelfRelay && isEmptyCell($this, target) ? looseSpaceKickScore($this, board, blackSide, kick, turns) : 0;
                      var usefulKingRelease = kingSelfRelay && (kingZoneKickHasTeamContinuation($this, board, blackSide, kick, turns) || progress_0 > 0 || kingZoneSpaceScore > 3500);
                      if (kingSelfRelay && !usefulKingRelease) {
                        urgency_0 = urgency_0 - 70000 | 0;
                      } else if (!goalShot && kickTargetsOwnKingZone($this, board, blackSide, kick)) {
                        urgency_0 = urgency_0 + (usefulKingRelease ? 3200 : progress_0 > 0 ? 1800 : 0) | 0;
                      }
                      var tmp_2 = urgency_0;
                      var tmp_3;
                      if (goalShot) {
                        tmp_3 = rookLineGoalShotControlledByDefenderKing($this, board, blackSide, kick) ? -35000 : 200000;
                      } else if (isOwnPiece($this, target, blackSide)) {
                        var passScore = directOwnPiecePassScore($this, board, blackSide, kick, turns);
                        if (blackSide && $this.memory_1.consecutiveOwnPasses_1 >= 1 && passScore < 30000)
                          passScore = passScore - 22000 | 0;
                        tmp_3 = (passScore + kingRemoteDistributionScore($this, board, blackSide, kick, turns) | 0) - (blackSide ? blackKingHubCyclePenalty($this, board, kick, turns) + blackGeneralPassCyclePenalty($this, board, kick, turns) | 0 : 0) | 0;
                      } else if (isEmptyCell($this, target)) {
                        // Inline function 'kotlin.math.max' call
                        var tmp$ret$4 = Math.max(0, progress_0);
                        tmp_3 = (((((900 + imul(tmp$ret$4, 220) | 0) - imul(abs(er_0 - 4 | 0), 20) | 0) + looseSpaceKickScore($this, board, blackSide, kick, turns) | 0) + teammateKingHubRelayScore($this, board, blackSide, kick, turns) | 0) + kingRemoteDistributionScore($this, board, blackSide, kick, turns) | 0) - (blackSide ? blackKingHubCyclePenalty($this, board, kick, turns) : 0) | 0;
                      } else if (isEnemyPiece($this, target, blackSide)) {
                        tmp_3 = -5000;
                      } else {
                        tmp_3 = 0;
                      }
                      urgency_0 = tmp_2 + tmp_3 | 0;
                      if (progress_0 <= 0 && !(target === 15) && !(target === 16))
                        urgency_0 = urgency_0 - (3500 + imul(abs(progress_0), 700) | 0) | 0;
                      // Inline function 'kotlin.collections.plusAssign' call
                      var element_0 = kick.copy$default_e79q0j_k$(VOID, VOID, VOID, VOID, VOID, VOID, urgency_0);
                      moves.add_utx5q5_k$(element_0);
                    }
                     while (inductionVariable_4 < 14);
                }
                 while (inductionVariable_3 < 9);
            }
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    // Inline function 'kotlin.collections.sortedByDescending' call
    // Inline function 'kotlin.comparisons.compareByDescending' call
    var tmp_4 = CppSoftwareAiPort$generateSideMoves$lambda;
    var tmp$ret$5 = new sam$kotlin_Comparator$0(tmp_4);
    var tmp$ret$6 = sortedWith(moves, tmp$ret$5);
    return take(tmp$ret$6, generatedMoveLimit($this));
  }
  function evaluatePositionForBlack($this, board, turns) {
    var score = 0;
    var ball = findBallInfo($this, board);
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 0;
        if (inductionVariable_0 < 14)
          do {
            var j = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = board[i][j];
            if (isBlackPiece($this, value) || isBlackBallPiece($this, value)) {
              score = score + pieceValueForEval($this, value) | 0;
              if (isBlackBallPiece($this, value)) {
                score = score + (($this.weights_1.possession_1 + imul(13 - j | 0, $this.weights_1.advance_1) | 0) - imul(abs(i - 4 | 0), 45) | 0) | 0;
              } else if (ball.blackHas_1) {
                score = score + (imul(passSupportScore($this, i, j, ball, true), $this.weights_1.support_1) / 100 | 0) | 0;
              } else if (ball.whiteHas_1) {
                score = score + blackGoalShieldScore($this, i, j, ball) | 0;
                var tmp = score;
                // Inline function 'kotlin.math.max' call
                var b = 8 - manhattan($this, i, j, ball.row_1, ball.col_1) | 0;
                var tmp$ret$0 = Math.max(0, b);
                score = tmp + imul(tmp$ret$0, 45) | 0;
              } else {
                var tmp_0 = score;
                // Inline function 'kotlin.math.max' call
                var b_0 = 10 - manhattan($this, i, j, ball.row_1, ball.col_1) | 0;
                var tmp$ret$1 = Math.max(0, b_0);
                score = tmp_0 + imul(tmp$ret$1, 65) | 0;
                score = score - imul(abs(i - 4 | 0), 14) | 0;
                if (5 <= j ? j <= 9 : false)
                  score = score + 60 | 0;
              }
              if (stripBall($this, value) === 11 && isAdjacentEight($this, i, j, ball.row_1, ball.col_1))
                score = score + (ball.whiteHas_1 || ball.loose_1 ? 900 : 120) | 0;
            } else if (isWhitePiece($this, value) || isWhiteBallPiece($this, value)) {
              score = score - pieceValueForEval($this, value) | 0;
              if (isWhiteBallPiece($this, value)) {
                score = score - (($this.weights_1.possession_1 + imul(j, $this.weights_1.advance_1) | 0) - imul(abs(i - 4 | 0), 45) | 0) | 0;
              } else if (ball.whiteHas_1) {
                score = score - (imul(passSupportScore($this, i, j, ball, false), $this.weights_1.support_1) / 200 | 0) | 0;
              } else if (ball.blackHas_1) {
                var tmp_1 = score;
                // Inline function 'kotlin.math.max' call
                var b_1 = 7 - manhattan($this, i, j, ball.row_1, ball.col_1) | 0;
                var tmp$ret$2 = Math.max(0, b_1);
                score = tmp_1 - imul(tmp$ret$2, 35) | 0;
              } else {
                var tmp_2 = score;
                // Inline function 'kotlin.math.max' call
                var b_2 = 8 - manhattan($this, i, j, ball.row_1, ball.col_1) | 0;
                var tmp$ret$3 = Math.max(0, b_2);
                score = tmp_2 - imul(tmp$ret$3, 35) | 0;
              }
              if (stripBall($this, value) === 6 && isAdjacentEight($this, i, j, ball.row_1, ball.col_1))
                score = score - (ball.blackHas_1 || ball.loose_1 ? 900 : 120) | 0;
            } else if (value === 17)
              score = score + (imul(13 - j | 0, 45) - imul(abs(i - 4 | 0), 25) | 0) | 0;
          }
           while (inductionVariable_0 < 14);
      }
       while (inductionVariable < 9);
    if (hasDirectGoalKick($this, board, true, turns))
      score = score + $this.weights_1.shot_1 | 0;
    if (hasDirectGoalKick($this, board, false, turns))
      score = score - $this.weights_1.shot_1 | 0;
    return score;
  }
  function evaluatePosition($this, board, blackSide, turns) {
    return blackSide ? evaluatePositionForBlack($this, board, turns) : evaluatePositionForBlack($this, mirrorMatrix($this, board), turns + 2 | 0);
  }
  function bestImmediateKickPlanScore($this, board, blackSide, turns) {
    var best = -536870912;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var sr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop: do {
            var sc = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = board[sr][sc];
            if (blackSide && !isBlackBallPiece($this, value) || (!blackSide && !isWhiteBallPiece($this, value)))
              continue $l$loop;
            var inductionVariable_1 = 0;
            if (inductionVariable_1 < 9)
              do {
                var er = inductionVariable_1;
                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                var inductionVariable_2 = 0;
                if (inductionVariable_2 < 14)
                  $l$loop_0: do {
                    var ec = inductionVariable_2;
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    if (sr === er && sc === ec || !canSideKick($this, board, blackSide, value, sr, sc, er, ec, turns))
                      continue $l$loop_0;
                    var kick = new SearchMove(MoveType_KICK_getInstance(), sr, sc, er, ec, stripBall($this, value), 0);
                    var score = kickTargetPlanScore($this, board, blackSide, kick, turns);
                    if (blackSide)
                      score = score - (blackKickMemoryPenalty($this, board, kick, turns) / 2 | 0) | 0;
                    // Inline function 'kotlin.math.max' call
                    var a = best;
                    var b = score;
                    best = Math.max(a, b);
                  }
                   while (inductionVariable_2 < 14);
              }
               while (inductionVariable_1 < 9);
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return best === -536870912 ? 0 : best;
  }
  function pickupContinuationScore($this, board, blackSide, move, turns) {
    if (!moveCollectsBall($this, board, move))
      return 0;
    var after = copyOfMatrix(board, $this);
    applySearchMove($this, after, move);
    var score = bestImmediateKickPlanScore($this, after, blackSide, turns + 1 | 0);
    var progress = forwardProgressForSide($this, blackSide, move.sc_1, move.ec_1);
    var tmp = score;
    // Inline function 'kotlin.math.max' call
    var tmp$ret$0 = Math.max(0, progress);
    score = tmp + imul(tmp$ret$0, 950) | 0;
    var tmp_0 = score;
    // Inline function 'kotlin.math.max' call
    var b = 5 - abs(move.er_1 - 4 | 0) | 0;
    var tmp$ret$1 = Math.max(0, b);
    score = tmp_0 + imul(tmp$ret$1, 120) | 0;
    if (movePassesThroughBall($this, board, move))
      score = score + 22000 | 0;
    else if (board[move.er_1][move.ec_1] === 17)
      score = score - 18000 | 0;
    var base = stripBall($this, move.piece_1);
    switch (base) {
      case 12:
      case 7:
      case 8:
      case 3:
      case 10:
      case 5:
        score = score + (movePassesThroughBall($this, board, move) ? 9000 : -5000) | 0;
        break;
    }
    if (base === 9 || base === 4)
      score = score + (score > 0 ? 5000 : 0) | 0;
    return score / 3 | 0;
  }
  function heldBallMovePlanScore($this, board, blackSide, move, turns) {
    var value = board[move.sr_1][move.sc_1];
    if (!move.type_1.equals(MoveType_MOVE_getInstance()) || (blackSide && !isBlackBallPiece($this, value) || (!blackSide && !isWhiteBallPiece($this, value))))
      return -536870912;
    var after = copyOfMatrix(board, $this);
    applySearchMove($this, after, move);
    var base = stripBall($this, value);
    var progress = forwardProgressForSide($this, blackSide, move.sc_1, move.ec_1);
    var score = bestImmediateKickPlanScore($this, after, blackSide, turns + 1 | 0) / 2 | 0;
    score = score + (evaluatePositionForBlack($this, after, turns + 1 | 0) - evaluatePositionForBlack($this, board, turns) | 0) | 0;
    var tmp = score;
    // Inline function 'kotlin.math.max' call
    var tmp$ret$0 = Math.max(0, progress);
    score = tmp + imul(tmp$ret$0, 850) | 0;
    var tmp_0 = score;
    // Inline function 'kotlin.math.max' call
    var b = 5 - abs(move.er_1 - 4 | 0) | 0;
    var tmp$ret$1 = Math.max(0, b);
    score = tmp_0 + imul(tmp$ret$1, 120) | 0;
    var goalMouthCoverage = nextGoalMouthCoverageScore($this, after, blackSide, move.er_1, move.ec_1, after[move.er_1][move.ec_1], turns + 1 | 0);
    score = score + goalMouthCoverage | 0;
    if (targetInEnemyKingZone($this, after, blackSide, move.er_1, move.ec_1)) {
      var safeGoalMouthAlternative = hasSafeHeldBallGoalMouthMove($this, board, blackSide, move, turns);
      if (goalMouthCoverage === 0 || safeGoalMouthAlternative) {
        score = score - 320000 | 0;
      }
    }
    if (blackSide && base === 11 || (!blackSide && base === 6)) {
      score = score + (bestImmediateKickPlanScore($this, after, blackSide, turns + 1 | 0) / 3 | 0) | 0;
      var tmp_1 = score;
      // Inline function 'kotlin.math.max' call
      var tmp$ret$2 = Math.max(0, progress);
      score = tmp_1 + imul(tmp$ret$2, 900) | 0;
      var containsArg = move.er_1;
      if (2 <= containsArg ? containsArg <= 6 : false)
        score = score + 900 | 0;
    }
    if (blackSide && base === 12 || (!blackSide && base === 7)) {
      var shapeGain = bestImmediateKickPlanScore($this, after, blackSide, turns + 1 | 0) - bestImmediateKickPlanScore($this, board, blackSide, turns) | 0;
      score = score + (shapeGain > 0 ? shapeGain / 2 | 0 : shapeGain / 5 | 0) | 0;
      var lineShapeBonus = 0;
      var inductionVariable = 0;
      if (inductionVariable < 9)
        do {
          var er = inductionVariable;
          inductionVariable = inductionVariable + 1 | 0;
          var inductionVariable_0 = 0;
          if (inductionVariable_0 < 14)
            $l$loop_0: do {
              var ec = inductionVariable_0;
              inductionVariable_0 = inductionVariable_0 + 1 | 0;
              if (er === move.er_1 && ec === move.ec_1)
                continue $l$loop_0;
              var target = after[er][ec];
              if (!canSideKick($this, after, blackSide, after[move.er_1][move.ec_1], move.er_1, move.ec_1, er, ec, turns + 1 | 0))
                continue $l$loop_0;
              // Inline function 'kotlin.math.max' call
              var a = abs(er - move.er_1 | 0);
              var b_0 = abs(ec - move.ec_1 | 0);
              var dist = Math.max(a, b_0);
              if (isGoalShot($this, blackSide, target)) {
                var shot = new SearchMove(MoveType_KICK_getInstance(), move.er_1, move.ec_1, er, ec, base, 0);
                if (!rookLineGoalShotControlledByDefenderKing($this, after, blackSide, shot))
                  lineShapeBonus = lineShapeBonus + 30000 | 0;
              } else if (isOwnPiece($this, target, blackSide) && dist >= 2)
                lineShapeBonus = lineShapeBonus + 4200 | 0;
              else if (isEmptyCell($this, target) && dist >= 2) {
                var kick = new SearchMove(MoveType_KICK_getInstance(), move.er_1, move.ec_1, er, ec, base, 0);
                var tmp_2 = lineShapeBonus;
                // Inline function 'kotlin.math.max' call
                var b_1 = looseSpaceKickScore($this, after, blackSide, kick, turns + 1 | 0);
                lineShapeBonus = tmp_2 + (Math.max(0, b_1) / 3 | 0) | 0;
              }
            }
             while (inductionVariable_0 < 14);
        }
         while (inductionVariable < 9);
      var tmp_3 = score;
      // Inline function 'kotlin.math.min' call
      var a_0 = lineShapeBonus;
      score = tmp_3 + Math.min(a_0, 26000) | 0;
      score = score + 1200 | 0;
    }
    if (hasDirectGoalKick($this, board, blackSide, turns) && !hasDirectGoalKick($this, after, blackSide, turns + 1 | 0))
      score = score - 45000 | 0;
    return score;
  }
  function nextGoalMouthCoverageScore($this, board, blackSide, sr, sc, holder, turns) {
    var goalCol = blackSide ? 0 : 13;
    var score = 0;
    var inductionVariable = 3;
    if (inductionVariable <= 5)
      $l$loop_0: do {
        var gr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        if (!canSideKick($this, board, blackSide, holder, sr, sc, gr, goalCol, turns))
          continue $l$loop_0;
        var shot = new SearchMove(MoveType_KICK_getInstance(), sr, sc, gr, goalCol, stripBall($this, holder), 0);
        if (rookLineGoalShotControlledByDefenderKing($this, board, blackSide, shot))
          continue $l$loop_0;
        score = score + 92000 | 0;
        score = score + (gr === 4 ? 28000 : 12000) | 0;
      }
       while (inductionVariable <= 5);
    return score;
  }
  function hasSafeHeldBallGoalMouthMove($this, board, blackSide, move, turns) {
    var holder = board[move.sr_1][move.sc_1];
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var er = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop_1: do {
            var ec = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            if (er === move.er_1 && ec === move.ec_1 || (er === move.sr_1 && ec === move.sc_1))
              continue $l$loop_1;
            if (!canSideMove($this, board, blackSide, holder, move.sr_1, move.sc_1, er, ec, turns))
              continue $l$loop_1;
            var after = copyOfMatrix(board, $this);
            applySearchMove($this, after, new SearchMove(MoveType_MOVE_getInstance(), move.sr_1, move.sc_1, er, ec, stripBall($this, holder), 0));
            if (targetInEnemyKingZone($this, after, blackSide, er, ec))
              continue $l$loop_1;
            if (nextGoalMouthCoverageScore($this, after, blackSide, er, ec, after[er][ec], turns + 1 | 0) > 0)
              return true;
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return false;
  }
  function kickTargetPlanScore($this, board, blackSide, kick, turns) {
    var target = board[kick.er_1][kick.ec_1];
    if (kingAdjacentEmptySelfRecaptureRisk($this, board, blackSide, kick, turns))
      return -268435456;
    var progress = forwardProgressForSide($this, blackSide, kick.sc_1, kick.ec_1);
    // Inline function 'kotlin.math.max' call
    var b = 5 - abs(kick.er_1 - 4 | 0) | 0;
    var tmp$ret$0 = Math.max(0, b);
    var centerScore = imul(tmp$ret$0, 60);
    var fieldScore = fieldKickDirectionScore($this, board, blackSide, kick, turns);
    var goalShot = isGoalShot($this, blackSide, target);
    var kingSelfRelay = !goalShot && kickIsKingSelfRelay($this, board, blackSide, kick);
    var kingZoneSpaceScore = kingSelfRelay && isEmptyCell($this, target) ? looseSpaceKickScore($this, board, blackSide, kick, turns) : 0;
    var usefulKingRelease = kingSelfRelay && (kingZoneKickHasTeamContinuation($this, board, blackSide, kick, turns) || progress > 0 || kingZoneSpaceScore > 3500);
    if (kingSelfRelay && !usefulKingRelease)
      return -70000;
    var tmp;
    if (!goalShot && kickTargetsOwnKingZone($this, board, blackSide, kick)) {
      tmp = usefulKingRelease ? 3200 : progress > 0 ? 1800 : 0;
    } else {
      tmp = 0;
    }
    var kingRelayScore = tmp;
    var tmp_0;
    if (goalShot) {
      tmp_0 = rookLineGoalShotControlledByDefenderKing($this, board, blackSide, kick) ? -35000 : 260000;
    } else if (isOwnPiece($this, target, blackSide)) {
      tmp_0 = (((((directOwnPiecePassScore($this, board, blackSide, kick, turns) + centerScore | 0) + kingRelayScore | 0) + 7000 | 0) + fieldScore | 0) + kingRemoteDistributionScore($this, board, blackSide, kick, turns) | 0) - (blackSide ? blackKingHubCyclePenalty($this, board, kick, turns) + blackGeneralPassCyclePenalty($this, board, kick, turns) | 0 : 0) | 0;
    } else if (isEmptyCell($this, target)) {
      // Inline function 'kotlin.math.max' call
      var tmp$ret$1 = Math.max(0, progress);
      tmp_0 = (((((((2600 + imul(tmp$ret$1, 360) | 0) + centerScore | 0) + kingRelayScore | 0) + fieldScore | 0) + looseSpaceKickScore($this, board, blackSide, kick, turns) | 0) + teammateKingHubRelayScore($this, board, blackSide, kick, turns) | 0) + kingRemoteDistributionScore($this, board, blackSide, kick, turns) | 0) - (blackSide ? blackKingHubCyclePenalty($this, board, kick, turns) : 0) | 0;
    } else if (isEnemyPiece($this, target, blackSide)) {
      tmp_0 = -9000;
    } else {
      tmp_0 = -3000;
    }
    return tmp_0;
  }
  function directOwnPiecePassScore($this, board, blackSide, kick, turns) {
    var target = board[kick.er_1][kick.ec_1];
    if (!isOwnPiece($this, target, blackSide))
      return -268435456;
    var after = copyOfMatrix(board, $this);
    applySearchMove($this, after, kick);
    var receiver = after[kick.er_1][kick.ec_1];
    var base = stripBall($this, receiver);
    var progress = forwardProgressForSide($this, blackSide, kick.sc_1, kick.ec_1);
    var tmp = receiverPiecePassBase($this, base);
    // Inline function 'kotlin.math.max' call
    var tmp$ret$0 = Math.max(0, progress);
    var tmp_0 = tmp + imul(tmp$ret$0, 1200) | 0;
    // Inline function 'kotlin.math.max' call
    var tmp$ret$1 = Math.max(0, progress);
    var tmp_1 = tmp_0 + imul(tmp$ret$1, 620) | 0;
    // Inline function 'kotlin.math.max' call
    var b = 5 - abs(kick.er_1 - 4 | 0) | 0;
    var tmp$ret$2 = Math.max(0, b);
    var score = tmp_1 + imul(tmp$ret$2, 420) | 0;
    var bestNextKick = -536870912;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var er = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 0;
        if (inductionVariable_0 < 14)
          $l$loop: do {
            var ec = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            if (er === kick.er_1 && ec === kick.ec_1)
              continue $l$loop;
            if (canSideKick($this, after, blackSide, receiver, kick.er_1, kick.ec_1, er, ec, turns + 1 | 0)) {
              // Inline function 'kotlin.math.max' call
              var a = bestNextKick;
              var b_0 = directReceiverKickShapeScore($this, after, blackSide, kick.er_1, kick.ec_1, receiver, er, ec, turns + 1 | 0);
              bestNextKick = Math.max(a, b_0);
            }
          }
           while (inductionVariable_0 < 14);
      }
       while (inductionVariable < 9);
    if (bestNextKick > -268435456)
      score = score + (imul(bestNextKick, 2) / 3 | 0) | 0;
    else
      score = score - 2600 | 0;
    var bestCarry = 0;
    var inductionVariable_1 = 0;
    if (inductionVariable_1 < 9)
      do {
        var er_0 = inductionVariable_1;
        inductionVariable_1 = inductionVariable_1 + 1 | 0;
        var inductionVariable_2 = 1;
        if (inductionVariable_2 < 13)
          $l$loop_0: do {
            var ec_0 = inductionVariable_2;
            inductionVariable_2 = inductionVariable_2 + 1 | 0;
            if (er_0 === kick.er_1 && ec_0 === kick.ec_1)
              continue $l$loop_0;
            if (canSideMove($this, after, blackSide, receiver, kick.er_1, kick.ec_1, er_0, ec_0, turns + 1 | 0)) {
              // Inline function 'kotlin.math.max' call
              var a_0 = bestCarry;
              // Inline function 'kotlin.math.max' call
              var b_1 = forwardProgressForSide($this, blackSide, kick.ec_1, ec_0);
              var tmp$ret$4 = Math.max(0, b_1);
              var tmp_2 = imul(tmp$ret$4, 520);
              // Inline function 'kotlin.math.max' call
              var b_2 = 5 - abs(er_0 - 4 | 0) | 0;
              var tmp$ret$5 = Math.max(0, b_2);
              var b_3 = tmp_2 + imul(tmp$ret$5, 90) | 0;
              bestCarry = Math.max(a_0, b_3);
            }
          }
           while (inductionVariable_2 < 13);
      }
       while (inductionVariable_1 < 9);
    var tmp_3 = score;
    // Inline function 'kotlin.math.min' call
    var a_1 = bestCarry;
    score = tmp_3 + Math.min(a_1, 9000) | 0;
    var enemyKing = blackSide ? 6 : 11;
    // Inline function 'kotlin.math.max' call
    var b_4 = kick.er_1 - 1 | 0;
    var inductionVariable_3 = Math.max(0, b_4);
    // Inline function 'kotlin.math.min' call
    var b_5 = kick.er_1 + 1 | 0;
    var last = Math.min(8, b_5);
    if (inductionVariable_3 <= last)
      do {
        var r = inductionVariable_3;
        inductionVariable_3 = inductionVariable_3 + 1 | 0;
        // Inline function 'kotlin.math.max' call
        var b_6 = kick.ec_1 - 1 | 0;
        var inductionVariable_4 = Math.max(1, b_6);
        // Inline function 'kotlin.math.min' call
        var b_7 = kick.ec_1 + 1 | 0;
        var last_0 = Math.min(12, b_7);
        if (inductionVariable_4 <= last_0)
          do {
            var c = inductionVariable_4;
            inductionVariable_4 = inductionVariable_4 + 1 | 0;
            if (stripBall($this, after[r][c]) === enemyKing)
              score = score - 11000 | 0;
          }
           while (!(c === last_0));
      }
       while (!(r === last));
    if (progress <= 0 && bestNextKick < 7000)
      score = score - (3200 + imul(abs(progress), 700) | 0) | 0;
    if (bestNextKick >= 20000 || bestCarry >= 3000 || progress > 0)
      score = score + 8500 | 0;
    return score;
  }
  function directReceiverKickShapeScore($this, board, blackSide, sr, sc, value, er, ec, turns) {
    var target = board[er][ec];
    var progress = forwardProgressForSide($this, blackSide, sc, ec);
    // Inline function 'kotlin.math.max' call
    var b = 5 - abs(er - 4 | 0) | 0;
    var center = Math.max(0, b);
    var tmp;
    if (isGoalShot($this, blackSide, target)) {
      var shot = new SearchMove(MoveType_KICK_getInstance(), sr, sc, er, ec, stripBall($this, value), 0);
      tmp = rookLineGoalShotControlledByDefenderKing($this, board, blackSide, shot) ? -20000 : 130000;
    } else if (isOwnPiece($this, target, blackSide)) {
      var receiverKick = new SearchMove(MoveType_KICK_getInstance(), sr, sc, er, ec, stripBall($this, value), 0);
      // Inline function 'kotlin.math.max' call
      var tmp$ret$1 = Math.max(0, progress);
      tmp = ((12000 + imul(tmp$ret$1, 900) | 0) + imul(center, 260) | 0) + (fieldKickDirectionScore($this, board, blackSide, receiverKick, turns) / 2 | 0) | 0;
    } else if (isEmptyCell($this, target)) {
      var nextKick = new SearchMove(MoveType_KICK_getInstance(), sr, sc, er, ec, stripBall($this, value), 0);
      // Inline function 'kotlin.math.max' call
      var tmp$ret$2 = Math.max(0, progress);
      var tmp_0 = (4200 + imul(tmp$ret$2, 520) | 0) + imul(center, 180) | 0;
      // Inline function 'kotlin.math.max' call
      var b_0 = looseSpaceKickScore($this, board, blackSide, nextKick, turns);
      tmp = tmp_0 + (Math.max(0, b_0) / 3 | 0) | 0;
    } else if (isEnemyPiece($this, target, blackSide)) {
      tmp = -3500;
    } else {
      tmp = -1200;
    }
    return tmp;
  }
  function looseSpaceKickScore($this, board, blackSide, kick, turns) {
    if (!isEmptyCell($this, board[kick.er_1][kick.ec_1]))
      return 0;
    var after = copyOfMatrix(board, $this);
    after[kick.sr_1][kick.sc_1] = stripBall($this, after[kick.sr_1][kick.sc_1]);
    after[kick.er_1][kick.ec_1] = 17;
    var ownAccess = countSideLooseBallAccess($this, after, blackSide, kick.er_1, kick.ec_1, turns + 1 | 0, false);
    var enemyAccess = countSideLooseBallAccess($this, after, !blackSide, kick.er_1, kick.ec_1, turns + 1 | 0, true);
    var ownDelayedQueen = countDelayedQueenLooseBallAccess($this, after, blackSide, kick.er_1, kick.ec_1, turns + 2 | 0);
    var enemyTwoStep = enemyAccess + countSideLooseBallAccess($this, after, !blackSide, kick.er_1, kick.ec_1, turns + 2 | 0, true) | 0;
    var progress = forwardProgressForSide($this, blackSide, kick.sc_1, kick.ec_1);
    var score = fieldKickDirectionScore($this, board, blackSide, kick, turns);
    if (ownAccess > 0) {
      var tmp = score;
      var tmp_0 = 4200 + imul(ownAccess, 1800) | 0;
      // Inline function 'kotlin.math.max' call
      var tmp$ret$0 = Math.max(0, progress);
      var tmp_1 = tmp_0 + imul(tmp$ret$0, 520) | 0;
      // Inline function 'kotlin.math.max' call
      var b = 5 - abs(kick.er_1 - 4 | 0) | 0;
      var tmp$ret$1 = Math.max(0, b);
      score = tmp + (tmp_1 + imul(tmp$ret$1, 140) | 0) | 0;
    } else {
      score = score - 2200 | 0;
    }
    if (ownAccess === 0 && ownDelayedQueen > 0) {
      score = score + (enemyTwoStep === 0 ? 5600 + imul(ownDelayedQueen, 900) | 0 : enemyTwoStep <= ownDelayedQueen ? 2400 + imul(ownDelayedQueen, 450) | 0 : 0) | 0;
    }
    if (enemyAccess === 0)
      score = score + 2600 | 0;
    else if (enemyAccess > ownAccess)
      score = score - (5200 + imul(enemyAccess - ownAccess | 0, 2200) | 0) | 0;
    else
      score = score - imul(enemyAccess, 900) | 0;
    if (ownAccess === 0 && enemyAccess === 0) {
      var tmp_2 = score;
      // Inline function 'kotlin.math.max' call
      var tmp$ret$2 = Math.max(0, progress);
      score = tmp_2 + (1800 + imul(tmp$ret$2, 360) | 0) | 0;
    }
    if (progress < 0 && ownAccess <= enemyAccess)
      score = score - (3500 + imul(abs(progress), 900) | 0) | 0;
    return score;
  }
  function teammateKingHubRelayScore($this, board, blackSide, kick, turns) {
    if (!kickIsTeammateKingHubRelay($this, board, blackSide, kick))
      return 0;
    var tmp0_elvis_lhs = findSideKing($this, board, blackSide);
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return 0;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var king = tmp;
    var after = copyOfMatrix(board, $this);
    after[kick.sr_1][kick.sc_1] = stripBall($this, after[kick.sr_1][kick.sc_1]);
    after[kick.er_1][kick.ec_1] = 17;
    var enemyAccess = countSideLooseBallAccess($this, after, !blackSide, kick.er_1, kick.ec_1, turns + 1 | 0, true);
    var ownNonKingAccess = countSideLooseBallAccess($this, after, blackSide, kick.er_1, kick.ec_1, turns + 1 | 0, false);
    var progress = forwardProgressForSide($this, blackSide, kick.sc_1, kick.ec_1);
    // Inline function 'kotlin.math.max' call
    var b = 5 - abs(kick.er_1 - 4 | 0) | 0;
    var tmp$ret$0 = Math.max(0, b);
    var tmp_0 = 14500 + imul(tmp$ret$0, 420) | 0;
    // Inline function 'kotlin.math.max' call
    var tmp$ret$1 = Math.max(0, progress);
    var score = tmp_0 + imul(tmp$ret$1, 760) | 0;
    if (enemyAccess === 0)
      score = score + 9000 | 0;
    else
      score = score - imul(enemyAccess, 2600) | 0;
    if (ownNonKingAccess > 0) {
      var tmp_1 = score;
      // Inline function 'kotlin.math.min' call
      var a = imul(ownNonKingAccess, 900);
      score = tmp_1 + Math.min(a, 4500) | 0;
    }
    var kingBoard = copyOfMatrix(after, $this);
    kingBoard[kick.er_1][kick.ec_1] = baseCellState($this, kick.er_1, kick.ec_1);
    kingBoard[king.r_1][king.c_1] = (blackSide ? 11 : 6) + 17 | 0;
    var bestKingKick = -536870912;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var er = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 0;
        if (inductionVariable_0 < 14)
          $l$loop: do {
            var ec = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            if (er === king.r_1 && ec === king.c_1)
              continue $l$loop;
            if (canSideKick($this, kingBoard, blackSide, kingBoard[king.r_1][king.c_1], king.r_1, king.c_1, er, ec, turns + 1 | 0)) {
              // Inline function 'kotlin.math.max' call
              var a_0 = bestKingKick;
              var b_0 = directReceiverKickShapeScore($this, kingBoard, blackSide, king.r_1, king.c_1, kingBoard[king.r_1][king.c_1], er, ec, turns + 1 | 0);
              bestKingKick = Math.max(a_0, b_0);
            }
          }
           while (inductionVariable_0 < 14);
      }
       while (inductionVariable < 9);
    if (bestKingKick > -268435456)
      score = score + (bestKingKick / 2 | 0) | 0;
    else
      score = score - 3200 | 0;
    if (progress < 0 && bestKingKick < 18000 && enemyAccess > 0)
      score = score - (6500 + imul(abs(progress), 900) | 0) | 0;
    return score;
  }
  function kingRemoteDistributionScore($this, board, blackSide, kick, turns) {
    var ownKing = blackSide ? 11 : 6;
    if (!(stripBall($this, board[kick.sr_1][kick.sc_1]) === ownKing))
      return 0;
    var target = board[kick.er_1][kick.ec_1];
    if (isGoalShot($this, blackSide, target))
      return 0;
    // Inline function 'kotlin.math.max' call
    var a = abs(kick.er_1 - kick.sr_1 | 0);
    var b = abs(kick.ec_1 - kick.sc_1 | 0);
    var distance = Math.max(a, b);
    var progress = forwardProgressForSide($this, blackSide, kick.sc_1, kick.ec_1);
    var ownKingZone = kickTargetsOwnKingZone($this, board, blackSide, kick);
    var directOwnPiece = isOwnPiece($this, target, blackSide) && !(stripBall($this, target) === ownKing);
    var emptyTarget = isEmptyCell($this, target);
    var spaceScore = emptyTarget ? looseSpaceKickScore($this, board, blackSide, kick, turns) : 0;
    var usefulShortSpace = ownKingZone && emptyTarget && spaceScore > 3500;
    var score = 0;
    if (distance >= 2) {
      var tmp = score;
      var tmp_0 = 6500 + imul(distance, 900) | 0;
      // Inline function 'kotlin.math.max' call
      var tmp$ret$1 = Math.max(0, progress);
      score = tmp + (tmp_0 + imul(tmp$ret$1, 650) | 0) | 0;
    } else if (directOwnPiece || usefulShortSpace)
      score = score + (directOwnPiece ? 2500 : 1200) | 0;
    else
      score = score - 8500 | 0;
    if (directOwnPiece)
      score = score + (distance >= 2 ? 10500 : 2500) | 0;
    else if (emptyTarget)
      score = score + ((spaceScore / 2 | 0) + (distance >= 2 && spaceScore > 0 ? 5200 : usefulShortSpace ? 6200 : 0) | 0) | 0;
    else if (isEnemyPiece($this, target, blackSide))
      score = score - 14000 | 0;
    if (ownKingZone) {
      score = score + (directOwnPiece ? 1200 : usefulShortSpace ? 1800 : -18000) | 0;
    }
    return score;
  }
  function fieldKickDirectionScore($this, board, blackSide, kick, turns) {
    var target = board[kick.er_1][kick.ec_1];
    if (!isEmptyCell($this, target) && !isOwnPiece($this, target, blackSide))
      return 0;
    var ownHalf = blackSide ? kick.ec_1 >= 7 : kick.ec_1 < 7;
    var ownGoalDistance = distanceFromGoalMouth($this, kick.er_1, kick.ec_1, blackSide);
    var enemyGoalDistance = distanceFromGoalMouth($this, kick.er_1, kick.ec_1, !blackSide);
    var enemyAccess = 0;
    var after = copyOfMatrix(board, $this);
    applySearchMove($this, after, kick);
    if (isEmptyCell($this, target)) {
      enemyAccess = countSideLooseBallAccess($this, after, !blackSide, kick.er_1, kick.ec_1, turns + 1 | 0, true) + countSideLooseBallAccess($this, after, !blackSide, kick.er_1, kick.ec_1, turns + 2 | 0, true) | 0;
    }
    var progress = forwardProgressForSide($this, blackSide, kick.sc_1, kick.ec_1);
    var score = 0;
    if (ownHalf) {
      score = score + imul(ownGoalDistance, 950) | 0;
      var tmp = score;
      // Inline function 'kotlin.math.max' call
      var tmp$ret$0 = Math.max(0, progress);
      score = tmp + imul(tmp$ret$0, 650) | 0;
      var tmp_0 = score;
      // Inline function 'kotlin.math.max' call
      var b = -progress | 0;
      var tmp$ret$1 = Math.max(0, b);
      score = tmp_0 - imul(tmp$ret$1, 1450) | 0;
      if (ownGoalDistance <= 4)
        score = score - 9000 | 0;
    } else {
      var tmp_1 = score;
      // Inline function 'kotlin.math.max' call
      var b_0 = 13 - enemyGoalDistance | 0;
      var tmp$ret$2 = Math.max(0, b_0);
      score = tmp_1 + imul(tmp$ret$2, 1150) | 0;
      var tmp_2 = score;
      // Inline function 'kotlin.math.max' call
      var tmp$ret$3 = Math.max(0, progress);
      score = tmp_2 + imul(tmp$ret$3, 900) | 0;
      if (targetInEnemyKingZone($this, board, blackSide, kick.er_1, kick.ec_1))
        score = score - 18000 | 0;
      score = score - imul(enemyAccess, 2500) | 0;
    }
    return score;
  }
  function makeWayPlanScore($this, board, blackSide, move, turns, hasImmediateBallGain) {
    if (!move.type_1.equals(MoveType_MOVE_getInstance()) || hasImmediateBallGain || moveCollectsBall($this, board, move))
      return 0;
    var ball = findBallInfo($this, board);
    if (!ball.loose_1 || kingCanStealAfterMove($this, move, ball))
      return 0;
    var movingValue = board[move.sr_1][move.sc_1];
    if (blackSide && isBlackBallPiece($this, movingValue) || (!blackSide && isWhiteBallPiece($this, movingValue)))
      return 0;
    var beforeOwn = countSideLooseBallAccess($this, board, blackSide, ball.row_1, ball.col_1, turns, true);
    if (beforeOwn > 2)
      return 0;
    var after = copyOfMatrix(board, $this);
    applySearchMove($this, after, move);
    var afterOwn = countSideLooseBallAccess($this, after, blackSide, ball.row_1, ball.col_1, turns + 1 | 0, true);
    if (afterOwn <= beforeOwn)
      return 0;
    var enemyAccess = countSideLooseBallAccess($this, after, !blackSide, ball.row_1, ball.col_1, turns + 1 | 0, true);
    var score = 24000 + imul(afterOwn - beforeOwn | 0, 2800) | 0;
    var tmp = score;
    // Inline function 'kotlin.math.max' call
    var b = forwardProgressForSide($this, blackSide, move.sc_1, move.ec_1);
    var tmp$ret$0 = Math.max(0, b);
    score = tmp + imul(tmp$ret$0, 220) | 0;
    score = score - imul(enemyAccess, 1400) | 0;
    score = score - imul(manhattan($this, move.er_1, move.ec_1, ball.row_1, ball.col_1), 90) | 0;
    if (enemyAccess === 0)
      score = score + 9000 | 0;
    // Inline function 'kotlin.math.max' call
    var b_0 = score;
    return Math.max(0, b_0);
  }
  function blackKickMemoryPenalty($this, board, move, turns) {
    if (!move.type_1.equals(MoveType_KICK_getInstance()))
      return 0;
    var target = board[move.er_1][move.ec_1];
    var ownPass = isBlackPiece($this, target);
    var goalShot = target === 15;
    var progress = forwardProgressForSide($this, true, move.sc_1, move.ec_1);
    var penalty = 0;
    if (!goalShot && kickIsKingSelfRelay($this, board, true, move)) {
      penalty = penalty + (kingAdjacentEmptySelfRecaptureRisk($this, board, true, move, 0) ? 250000 : isBlackPiece($this, target) && !(stripBall($this, target) === 11) ? 0 : isEmptyCell($this, target) && progress > 0 ? 3000 : 90000) | 0;
    } else if (!goalShot && kickTargetsOwnKingZone($this, board, true, move) && progress <= 0) {
      var hub = teammateKingHubRelayScore($this, board, true, move, 0);
      penalty = penalty + (hub > 18000 ? 0 : 22000) | 0;
    }
    penalty = penalty + blackKingHubCyclePenalty($this, board, move, turns) | 0;
    penalty = penalty + blackGeneralPassCyclePenalty($this, board, move, turns) | 0;
    if (ownPass) {
      var passValue = directOwnPiecePassScore($this, board, true, move, turns);
      penalty = penalty + (passValue > 18000 ? -4000 : 4500) | 0;
      if ($this.memory_1.consecutiveOwnPasses_1 >= 1)
        penalty = penalty + (passValue > 26000 ? 9000 : 22000) | 0;
      if (progress <= 1)
        penalty = penalty + (passValue > 26000 ? 0 : passValue > 16000 ? 2500 : 9000) | 0;
    }
    if (move.sr_1 === $this.memory_1.toR_1 && move.sc_1 === $this.memory_1.toC_1 && move.er_1 === $this.memory_1.fromR_1 && move.ec_1 === $this.memory_1.fromC_1)
      penalty = penalty + 60000 | 0;
    if (!goalShot && progress < 0)
      penalty = penalty + 12000 | 0;
    return penalty;
  }
  function blackKingHubCyclePenalty($this, board, move, turns) {
    if (!move.type_1.equals(MoveType_KICK_getInstance()) || move.sr_1 < 0 || move.er_1 < 0 || board[move.er_1][move.ec_1] === 15)
      return 0;
    var penalty = 0;
    var base = stripBall($this, board[move.sr_1][move.sc_1]);
    if (kickIsTeammateKingHubRelay($this, board, true, move) && moveMatchesLastKingPassReceiver($this, board, move)) {
      var hub = teammateKingHubRelayScore($this, board, true, move, turns);
      penalty = penalty + (hub > 45000 ? 45000 : 130000) | 0;
      penalty = penalty + imul($this.memory_1.kingHubCycleCount_1, 70000) | 0;
    }
    if (base === 11 && isBlackPiece($this, board[move.er_1][move.ec_1]) && moveTargetsLastHubSender($this, board, move)) {
      var pass = directOwnPiecePassScore($this, board, true, move, turns);
      penalty = penalty + (pass > 60000 ? 35000 : 115000) | 0;
      penalty = penalty + imul($this.memory_1.kingHubCycleCount_1, 65000) | 0;
    }
    return penalty;
  }
  function blackGeneralPassCyclePenalty($this, board, move, turns) {
    if (!ownPassWouldRepeatChain($this, board, move))
      return 0;
    var passValue = directOwnPiecePassScore($this, board, true, move, turns);
    return (passValue > 70000 ? 45000 : 125000) + imul($this.memory_1.generalPassCycleCount_1, 65000) | 0;
  }
  function ownPassWouldRepeatChain($this, board, move) {
    if (!move.type_1.equals(MoveType_KICK_getInstance()) || move.sr_1 < 0 || move.er_1 < 0 || !isBlackPiece($this, board[move.er_1][move.ec_1]))
      return false;
    var fromPiece = stripBall($this, board[move.sr_1][move.sc_1]);
    var toPiece = stripBall($this, board[move.er_1][move.ec_1]);
    var inductionVariable = 0;
    var last = $this.memory_1.recentOwnPassCount_1;
    if (inductionVariable < last)
      $l$loop: do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var twoPieceReturn = $this.memory_1.recentOwnPassToR_1[i] === move.sr_1 && $this.memory_1.recentOwnPassToC_1[i] === move.sc_1 && $this.memory_1.recentOwnPassFromR_1[i] === move.er_1 && $this.memory_1.recentOwnPassFromC_1[i] === move.ec_1;
        if (twoPieceReturn)
          return true;
        var continues = $this.memory_1.recentOwnPassToR_1[i] === move.sr_1 && $this.memory_1.recentOwnPassToC_1[i] === move.sc_1 && $this.memory_1.recentOwnPassToPiece_1[i] === fromPiece;
        if (!continues)
          continue $l$loop;
        var inductionVariable_0 = i + 1 | 0;
        var last_0 = $this.memory_1.recentOwnPassCount_1;
        if (inductionVariable_0 < last_0)
          do {
            var j = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var closes = $this.memory_1.recentOwnPassToR_1[j] === $this.memory_1.recentOwnPassFromR_1[i] && $this.memory_1.recentOwnPassToC_1[j] === $this.memory_1.recentOwnPassFromC_1[i] && $this.memory_1.recentOwnPassFromR_1[j] === move.er_1 && $this.memory_1.recentOwnPassFromC_1[j] === move.ec_1 && $this.memory_1.recentOwnPassFromPiece_1[j] === toPiece;
            if (closes)
              return true;
          }
           while (inductionVariable_0 < last_0);
      }
       while (inductionVariable < last);
    return false;
  }
  function countSideLooseBallAccess($this, board, blackSide, ballRow, ballCol, turns, includeKing) {
    var count = 0;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var sr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop_1: do {
            var sc = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = board[sr][sc];
            if (blackSide && !isBlackPiece($this, value) || (!blackSide && !isWhitePiece($this, value)))
              continue $l$loop_1;
            var base = stripBall($this, value);
            if (!includeKing && (blackSide && base === 11 || (!blackSide && base === 6)))
              continue $l$loop_1;
            var direct = new SearchMove(MoveType_MOVE_getInstance(), sr, sc, ballRow, ballCol, base, 0);
            if (canSideMove($this, board, blackSide, value, sr, sc, ballRow, ballCol, turns) && moveCollectsBall($this, board, direct)) {
              count = count + directLooseBallAccessWeight($this, base) | 0;
              continue $l$loop_1;
            }
            var foundPath = false;
            var inductionVariable_1 = 0;
            if (inductionVariable_1 < 9)
              $l$loop_4: do {
                var er = inductionVariable_1;
                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                var inductionVariable_2 = 1;
                if (inductionVariable_2 < 13)
                  $l$loop_3: do {
                    var ec = inductionVariable_2;
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    if (er === sr && ec === sc)
                      continue $l$loop_3;
                    var path = new SearchMove(MoveType_MOVE_getInstance(), sr, sc, er, ec, base, 0);
                    if (canSideMove($this, board, blackSide, value, sr, sc, er, ec, turns) && moveCollectsBall($this, board, path)) {
                      count = count + pathLooseBallAccessWeight($this, base) | 0;
                      foundPath = true;
                      break $l$loop_3;
                    }
                  }
                   while (inductionVariable_2 < 13);
                if (foundPath)
                  break $l$loop_4;
              }
               while (inductionVariable_1 < 9);
            if ((base === 11 || base === 6) && isAdjacentEight($this, sr, sc, ballRow, ballCol))
              count = count + 2 | 0;
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return count;
  }
  function countDelayedQueenLooseBallAccess($this, board, blackSide, ballRow, ballCol, turnsAfterOneOtherMove) {
    var queen = blackSide ? 12 : 7;
    var count = 0;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var sr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop_0: do {
            var sc = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = board[sr][sc];
            if (!(stripBall($this, value) === queen) || value > 17)
              continue $l$loop_0;
            var direct = new SearchMove(MoveType_MOVE_getInstance(), sr, sc, ballRow, ballCol, queen, 0);
            if (canSideMove($this, board, blackSide, value, sr, sc, ballRow, ballCol, turnsAfterOneOtherMove) && moveCollectsBall($this, board, direct)) {
              count = count + 6 | 0;
              continue $l$loop_0;
            }
            var found = false;
            var inductionVariable_1 = 0;
            if (inductionVariable_1 < 9)
              $l$loop_3: do {
                var er = inductionVariable_1;
                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                var inductionVariable_2 = 1;
                if (inductionVariable_2 < 13)
                  $l$loop_2: do {
                    var ec = inductionVariable_2;
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    if (er === sr && ec === sc)
                      continue $l$loop_2;
                    var path = new SearchMove(MoveType_MOVE_getInstance(), sr, sc, er, ec, queen, 0);
                    if (canSideMove($this, board, blackSide, value, sr, sc, er, ec, turnsAfterOneOtherMove) && moveCollectsBall($this, board, path)) {
                      count = count + 8 | 0;
                      found = true;
                      break $l$loop_2;
                    }
                  }
                   while (inductionVariable_2 < 13);
                if (found)
                  break $l$loop_3;
              }
               while (inductionVariable_1 < 9);
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return count;
  }
  function sideHasImmediateBallGain($this, board, blackSide, turns) {
    var ball = findBallInfo($this, board);
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var sr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop: do {
            var sc = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = board[sr][sc];
            if (blackSide && !(isBlackPiece($this, value) || isBlackBallPiece($this, value)) || (!blackSide && !(isWhitePiece($this, value) || isWhiteBallPiece($this, value))))
              continue $l$loop;
            var base = stripBall($this, value);
            if ((base === 11 || base === 6) && isAdjacentEight($this, sr, sc, ball.row_1, ball.col_1))
              return true;
            var inductionVariable_1 = 0;
            if (inductionVariable_1 < 9)
              do {
                var er = inductionVariable_1;
                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                var inductionVariable_2 = 1;
                if (inductionVariable_2 < 13)
                  do {
                    var ec = inductionVariable_2;
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    var move = new SearchMove(MoveType_MOVE_getInstance(), sr, sc, er, ec, base, 0);
                    if (canSideMove($this, board, blackSide, value, sr, sc, er, ec, turns) && moveCollectsBall($this, board, move))
                      return true;
                  }
                   while (inductionVariable_2 < 13);
              }
               while (inductionVariable_1 < 9);
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return false;
  }
  function hasDirectGoalKick($this, board, blackSide, turns) {
    return !(directGoalKick($this, board, blackSide, turns) == null);
  }
  function directGoalKick($this, board, blackSide, turns) {
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop: do {
            var j = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = board[i][j];
            if (blackSide && !isBlackBallPiece($this, value) || (!blackSide && !isWhiteBallPiece($this, value)))
              continue $l$loop;
            var goalCol = blackSide ? 0 : 13;
            var inductionVariable_1 = 3;
            if (inductionVariable_1 <= 5)
              do {
                var gr = inductionVariable_1;
                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                var shot = new SearchMove(MoveType_KICK_getInstance(), i, j, gr, goalCol, stripBall($this, value), 0);
                if (canSideKick($this, board, blackSide, value, i, j, gr, goalCol, turns) && !rookLineGoalShotControlledByDefenderKing($this, board, blackSide, shot))
                  return shot;
              }
               while (inductionVariable_1 <= 5);
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return null;
  }
  function emergencyKick($this, board, holder, turns) {
    // Inline function 'kotlin.collections.mutableListOf' call
    var scored = ArrayList_init_$Create$();
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var er = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 0;
        if (inductionVariable_0 < 14)
          $l$loop: do {
            var ec = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            if (!canSideKick($this, board, true, board[holder.r_1][holder.c_1], holder.r_1, holder.c_1, er, ec, turns))
              continue $l$loop;
            var candidate = new SearchMove(MoveType_KICK_getInstance(), holder.r_1, holder.c_1, er, ec, holder.piece_1, 0);
            var after = copyOfMatrix(board, $this);
            applySearchMove($this, after, candidate);
            var score = (kickTargetPlanScore($this, board, true, candidate, turns) - blackKickMemoryPenalty($this, board, candidate, turns) | 0) - repeatedPositionPenalty($this, after, turnsAfterSearchMove($this, turns, candidate)) | 0;
            // Inline function 'kotlin.collections.plusAssign' call
            var element = to(candidate.copy$default_e79q0j_k$(VOID, VOID, VOID, VOID, VOID, VOID, score), score);
            scored.add_utx5q5_k$(element);
          }
           while (inductionVariable_0 < 14);
      }
       while (inductionVariable < 9);
    return chooseNearBest($this, scored, 1200);
  }
  function applySearchMove($this, board, move) {
    var piece = board[move.sr_1][move.sc_1];
    if (move.type_1.equals(MoveType_KICK_getInstance())) {
      var target = board[move.er_1][move.ec_1];
      if (target === 15 || target === 16 || isEmptyCell($this, target)) {
        board[move.er_1][move.ec_1] = 17;
      } else if ((isWhitePiece($this, target) || isBlackPiece($this, target)) && target <= 12) {
        board[move.er_1][move.ec_1] = target + 17 | 0;
      }
      board[move.sr_1][move.sc_1] = stripBall($this, piece);
      return Unit_instance;
    }
    var ballsOnPath = aiBallCount($this, board, move.sr_1, move.sc_1, move.er_1, move.ec_1);
    var gainsBall = piece > 17 || ballsOnPath > 0 || board[move.er_1][move.ec_1] === 17;
    board[move.er_1][move.ec_1] = stripBall($this, piece) + (gainsBall ? 17 : 0) | 0;
    if (ballsOnPath > 0) {
      clearBallsOnPath($this, board, move.sr_1, move.sc_1, move.er_1, move.ec_1);
    }
    board[move.sr_1][move.sc_1] = baseCellState($this, move.sr_1, move.sc_1);
  }
  function canSideMove($this, board, blackSide, piece, sr, sc, er, ec, turns) {
    if (!(0 <= er ? er < 9 : false) || !(1 <= ec ? ec < 13 : false) || !isBoardTargetForMove($this, board[er][ec]))
      return false;
    var base = stripBall($this, piece);
    if (!blackSide && (3 <= base ? base <= 7 : false))
      base = base + 5 | 0;
    var rd = abs(er - sr | 0);
    var cd = abs(ec - sc | 0);
    switch (base) {
      case 8:
        return rookMoveLegal($this, board, sr, sc, er, ec);
      case 10:
        return bishopMoveLegal($this, board, sr, sc, er, ec);
      case 9:
        return rd === 2 && cd === 1 || (rd === 1 && cd === 2);
      case 11:
        return rd <= 1 && cd <= 1 && (rd + cd | 0) > 0;
      case 12:
        return queenMoveLegal($this, board, sr, sc, er, ec, turns);
      default:
        return false;
    }
  }
  function canSideKick($this, board, blackSide, piece, sr, sc, er, ec, turns) {
    if (!(0 <= er ? er < 9 : false) || !(0 <= ec ? ec < 14 : false))
      return false;
    if (blackSide && board[er][ec] === 16)
      return false;
    if (!blackSide && board[er][ec] === 15)
      return false;
    var base = stripBall($this, piece);
    var rook = blackSide ? 8 : 3;
    var knight = blackSide ? 9 : 4;
    var bishop = blackSide ? 10 : 5;
    var king = blackSide ? 11 : 6;
    var queen = blackSide ? 12 : 7;
    var rd = abs(er - sr | 0);
    var cd = abs(ec - sc | 0);
    var tmp;
    if (base === rook) {
      tmp = ((sr === er || sc === ec) && rd <= 3 && cd <= 3 && isPathClearForKick($this, board, sr, sc, er, ec));
    } else if (base === bishop) {
      tmp = (rd === cd && rd <= 3 && isPathClearForKick($this, board, sr, sc, er, ec));
    } else if (base === knight) {
      tmp = rd === 2 && cd === 1 || (rd === 1 && cd === 2);
    } else if (base === king) {
      var tmp_0;
      // Inline function 'kotlin.math.max' call
      var containsArg = Math.max(rd, cd);
      if (1 <= containsArg ? containsArg <= 4 : false) {
        tmp_0 = sr === er || sc === ec || rd === cd;
      } else {
        tmp_0 = false;
      }
      tmp = tmp_0;
    } else if (base === queen) {
      var tmp_1;
      if ((turns % 2 | 0) === 1) {
        tmp_1 = (rd === cd && rd <= 4 && isPathClearForKick($this, board, sr, sc, er, ec));
      } else {
        tmp_1 = ((sr === er || sc === ec) && rd <= 4 && cd <= 4 && isPathClearForKick($this, board, sr, sc, er, ec));
      }
      tmp = tmp_1;
    } else {
      tmp = false;
    }
    return tmp;
  }
  function rookMoveLegal($this, board, sr, sc, er, ec) {
    if (!(sr === er) && !(sc === ec))
      return false;
    if (abs(er - sr | 0) > 3 || abs(ec - sc | 0) > 3)
      return false;
    return pathClearForMove($this, board, sr, sc, er, ec);
  }
  function bishopMoveLegal($this, board, sr, sc, er, ec) {
    var rd = abs(er - sr | 0);
    var cd = abs(ec - sc | 0);
    if (!(rd === cd) || rd > 3)
      return false;
    return pathClearForMove($this, board, sr, sc, er, ec);
  }
  function queenMoveLegal($this, board, sr, sc, er, ec, turns) {
    var rd = abs(er - sr | 0);
    var cd = abs(ec - sc | 0);
    if ((turns % 2 | 0) === 0) {
      if (!(rd === cd) || rd > 4)
        return false;
    } else {
      if (!(sr === er) && !(sc === ec))
        return false;
      if (rd > 4 || cd > 4)
        return false;
    }
    return pathClearForMove($this, board, sr, sc, er, ec);
  }
  function pathClearForMove($this, board, sr, sc, er, ec) {
    var dr = step($this, er - sr | 0);
    var dc = step($this, ec - sc | 0);
    var r = sr + dr | 0;
    var c = sc + dc | 0;
    while (!(r === er) || !(c === ec)) {
      if (!(board[r][c] === 1) && !(board[r][c] === 2) && !(board[r][c] === 17))
        return false;
      r = r + dr | 0;
      c = c + dc | 0;
    }
    return true;
  }
  function isPathClearForKick($this, board, sr, sc, er, ec) {
    var dr = step($this, er - sr | 0);
    var dc = step($this, ec - sc | 0);
    var r = sr + dr | 0;
    var c = sc + dc | 0;
    while (!(r === er) || !(c === ec)) {
      if (!(board[r][c] === 1) && !(board[r][c] === 2))
        return false;
      r = r + dr | 0;
      c = c + dc | 0;
    }
    return true;
  }
  function aiBallCount($this, board, sr, sc, er, ec) {
    var dr = step($this, er - sr | 0);
    var dc = step($this, ec - sc | 0);
    if (!lineLike($this, sr, sc, er, ec))
      return 0;
    var count = 0;
    var r = sr + dr | 0;
    var c = sc + dc | 0;
    while (!(r === er) || !(c === ec)) {
      if (board[r][c] === 17) {
        count = count + 1 | 0;
      }
      r = r + dr | 0;
      c = c + dc | 0;
    }
    return count;
  }
  function clearBallsOnPath($this, board, sr, sc, er, ec) {
    var dr = step($this, er - sr | 0);
    var dc = step($this, ec - sc | 0);
    if (!lineLike($this, sr, sc, er, ec))
      return Unit_instance;
    var r = sr + dr | 0;
    var c = sc + dc | 0;
    while (!(r === er) || !(c === ec)) {
      if (board[r][c] === 17) {
        board[r][c] = baseCellState($this, r, c);
      }
      r = r + dr | 0;
      c = c + dc | 0;
    }
  }
  function moveCollectsBall($this, board, move) {
    return move.type_1.equals(MoveType_MOVE_getInstance()) && (board[move.er_1][move.ec_1] === 17 || aiBallCount($this, board, move.sr_1, move.sc_1, move.er_1, move.ec_1) > 0);
  }
  function movePassesThroughBall($this, board, move) {
    return move.type_1.equals(MoveType_MOVE_getInstance()) && !(board[move.er_1][move.ec_1] === 17) && aiBallCount($this, board, move.sr_1, move.sc_1, move.er_1, move.ec_1) > 0;
  }
  function kingCanStealAfterMove($this, move, ball) {
    return move.type_1.equals(MoveType_MOVE_getInstance()) && (stripBall($this, move.piece_1) === 11 || stripBall($this, move.piece_1) === 6) && isAdjacentEight($this, move.er_1, move.ec_1, ball.row_1, ball.col_1);
  }
  function turnsAfterSearchMove($this, turns, move) {
    return move.type_1.equals(MoveType_MOVE_getInstance()) ? turns + 1 | 0 : turns;
  }
  function blackActiveForSearch($this, board, turns) {
    var ball = findBallInfo($this, board);
    return ball.blackHas_1 ? true : ball.whiteHas_1 ? false : sideHasMoveStepRemaining($this, true, turns);
  }
  function findBallInfo($this, board) {
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 0;
        if (inductionVariable_0 < 14)
          do {
            var j = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = board[i][j];
            if (value === 17)
              return new BallInfo(i, j, true, false, false);
            else if (isBlackBallPiece($this, value))
              return new BallInfo(i, j, false, true, false);
            else if (isWhiteBallPiece($this, value))
              return new BallInfo(i, j, false, false, true);
          }
           while (inductionVariable_0 < 14);
      }
       while (inductionVariable < 9);
    return new BallInfo(4, 6, false, false, false);
  }
  function findSideBallPiece($this, board, blackSide) {
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 0;
        if (inductionVariable_0 < 14)
          do {
            var j = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = board[i][j];
            if (blackSide && isBlackBallPiece($this, value) || (!blackSide && isWhiteBallPiece($this, value))) {
              return new FoundPiece(i, j, stripBall($this, value));
            }
          }
           while (inductionVariable_0 < 14);
      }
       while (inductionVariable < 9);
    return null;
  }
  function findSideKing($this, board, blackSide) {
    var king = blackSide ? 11 : 6;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var i = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          do {
            var j = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            if (stripBall($this, board[i][j]) === king)
              return new Cell(i, j);
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return null;
  }
  function kickTargetsOwnKingZone($this, board, blackSide, kick) {
    var tmp0_elvis_lhs = findSideKing($this, board, blackSide);
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return false;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var king = tmp;
    return isAdjacentEight($this, kick.er_1, kick.ec_1, king.r_1, king.c_1);
  }
  function kickIsKingSelfRelay($this, board, blackSide, kick) {
    var ownKing = blackSide ? 11 : 6;
    return stripBall($this, board[kick.sr_1][kick.sc_1]) === ownKing && kickTargetsOwnKingZone($this, board, blackSide, kick);
  }
  function kickIsTeammateKingHubRelay($this, board, blackSide, kick) {
    var ownKing = blackSide ? 11 : 6;
    var target = board[kick.er_1][kick.ec_1];
    return !(stripBall($this, board[kick.sr_1][kick.sc_1]) === ownKing) && isEmptyCell($this, target) && kickTargetsOwnKingZone($this, board, blackSide, kick);
  }
  function kingAdjacentEmptySelfRecaptureRisk($this, board, blackSide, kick, turns) {
    var ownKing = blackSide ? 11 : 6;
    return stripBall($this, board[kick.sr_1][kick.sc_1]) === ownKing && isEmptyCell($this, board[kick.er_1][kick.ec_1]) && isAdjacentEight($this, kick.sr_1, kick.sc_1, kick.er_1, kick.ec_1) && (!sideHasMoveStepRemaining($this, blackSide, turns) || !kingZoneKickHasTeamContinuation($this, board, blackSide, kick, turns));
  }
  function kingZoneKickHasTeamContinuation($this, board, blackSide, kick, turns) {
    var target = board[kick.er_1][kick.ec_1];
    var ownKing = blackSide ? 11 : 6;
    if (isOwnPiece($this, target, blackSide) && !(stripBall($this, target) === ownKing))
      return true;
    if (!isEmptyCell($this, target))
      return false;
    var after = copyOfMatrix(board, $this);
    after[kick.sr_1][kick.sc_1] = stripBall($this, after[kick.sr_1][kick.sc_1]);
    after[kick.er_1][kick.ec_1] = 17;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var sr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop: do {
            var sc = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = after[sr][sc];
            if (!isOwnPiece($this, value, blackSide) || stripBall($this, value) === ownKing)
              continue $l$loop;
            var inductionVariable_1 = 0;
            if (inductionVariable_1 < 9)
              do {
                var er = inductionVariable_1;
                inductionVariable_1 = inductionVariable_1 + 1 | 0;
                var inductionVariable_2 = 1;
                if (inductionVariable_2 < 13)
                  do {
                    var ec = inductionVariable_2;
                    inductionVariable_2 = inductionVariable_2 + 1 | 0;
                    var pickup = new SearchMove(MoveType_MOVE_getInstance(), sr, sc, er, ec, stripBall($this, value), 0);
                    if (canSideMove($this, after, blackSide, value, sr, sc, er, ec, turns + 1 | 0) && moveCollectsBall($this, after, pickup))
                      return true;
                  }
                   while (inductionVariable_2 < 13);
              }
               while (inductionVariable_1 < 9);
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return false;
  }
  function moveMatchesLastKingPassReceiver($this, board, move) {
    return $this.memory_1.lastKingPassToR_1 >= 0 && move.sr_1 === $this.memory_1.lastKingPassToR_1 && move.sc_1 === $this.memory_1.lastKingPassToC_1 && stripBall($this, board[move.sr_1][move.sc_1]) === $this.memory_1.lastKingPassToPiece_1;
  }
  function moveTargetsLastHubSender($this, board, move) {
    return $this.memory_1.lastHubFromR_1 >= 0 && move.er_1 === $this.memory_1.lastHubFromR_1 && move.ec_1 === $this.memory_1.lastHubFromC_1 && stripBall($this, board[move.er_1][move.ec_1]) === $this.memory_1.lastHubFromPiece_1;
  }
  function blackGoalShieldScore($this, r, c, ball) {
    if (!ball.whiteHas_1 && !ball.loose_1)
      return 0;
    var score = 0;
    if (c >= ball.col_1 && c <= 12)
      score = score + 90 | 0;
    if ((3 <= r ? r <= 5 : false) && c >= 9)
      score = score + 130 | 0;
    score = score - imul(abs(r - ball.row_1 | 0), 18) | 0;
    return score;
  }
  function passSupportScore($this, r, c, ball, blackPerspective) {
    var goalCol = blackPerspective ? 0 : 13;
    var forward = blackPerspective ? ball.col_1 - c | 0 : c - ball.col_1 | 0;
    var score = 0;
    if (forward > 0)
      score = score + imul(forward, 55) | 0;
    score = score - imul(abs(r - ball.row_1 | 0), 20) | 0;
    var tmp = score;
    // Inline function 'kotlin.math.max' call
    var b = 5 - manhattan($this, r, c, ball.row_1, ball.col_1) | 0;
    var tmp$ret$0 = Math.max(0, b);
    score = tmp + imul(tmp$ret$0, 25) | 0;
    var tmp_0 = score;
    // Inline function 'kotlin.math.max' call
    var b_0 = 7 - abs(c - goalCol | 0) | 0;
    var tmp$ret$1 = Math.max(0, b_0);
    score = tmp_0 + imul(tmp$ret$1, 10) | 0;
    return score;
  }
  function targetInEnemyKingZone($this, board, blackSide, row, col) {
    var tmp0_elvis_lhs = findSideKing($this, board, !blackSide);
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return false;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var enemyKing = tmp;
    return isAdjacentEight($this, row, col, enemyKing.r_1, enemyKing.c_1);
  }
  function normalizedBoardForMemory($this, board) {
    return $this.realSide_1.equals(Side_WHITE_getInstance()) ? mirrorToBlackMatrix($this, board) : toMatrix($this, board);
  }
  function normalizedTurnsForMemory($this, turns) {
    return $this.realSide_1.equals(Side_WHITE_getInstance()) ? turns + 2 | 0 : turns;
  }
  function rememberPosition($this, board, turns) {
    var signature = positionSignature($this, board, turns);
    if (signature === $this.memory_1.lastPositionSignature_1)
      return Unit_instance;
    $this.memory_1.lastPositionSignature_1 = signature;
    // Inline function 'kotlin.collections.plusAssign' call
    $this.memory_1.positionHistory_1.add_utx5q5_k$(signature);
    // Inline function 'kotlin.collections.set' call
    var this_0 = $this.memory_1.positionCounts_1;
    var tmp0_elvis_lhs = $this.memory_1.positionCounts_1.get_wei43m_k$(signature);
    var value = (tmp0_elvis_lhs == null ? 0 : tmp0_elvis_lhs) + 1 | 0;
    this_0.put_4fpzoq_k$(signature, value);
    if ($this.memory_1.positionHistory_1.get_size_woubt6_k$() > 48) {
      var expired = $this.memory_1.positionHistory_1.removeAt_6niowx_k$(0);
      var tmp1_elvis_lhs = $this.memory_1.positionCounts_1.get_wei43m_k$(expired);
      var count = (tmp1_elvis_lhs == null ? 1 : tmp1_elvis_lhs) - 1 | 0;
      if (count <= 0)
        $this.memory_1.positionCounts_1.remove_gppy8k_k$(expired);
      else {
        // Inline function 'kotlin.collections.set' call
        $this.memory_1.positionCounts_1.put_4fpzoq_k$(expired, count);
      }
    }
  }
  function repeatedPositionPenalty($this, board, turns) {
    var tmp0_elvis_lhs = $this.memory_1.positionCounts_1.get_wei43m_k$(positionSignature($this, board, turns));
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return 0;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var repeats = tmp;
    return 170000 + imul(repeats, 90000) | 0;
  }
  function positionSignature($this, board, turns) {
    // Inline function 'kotlin.text.buildString' call
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'kotlin.apply' call
    var this_0 = StringBuilder_init_$Create$(382);
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.positionSignature.<anonymous>' call
    // Inline function 'kotlin.mod' call
    var r = turns % 4 | 0;
    var tmp$ret$0 = r + (4 & ((r ^ 4) & (r | (-r | 0))) >> 31) | 0;
    this_0.append_uppzia_k$(tmp$ret$0).append_58al37_k$(_Char___init__impl__6a9atx(124));
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var r_0 = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 0;
        if (inductionVariable_0 < 14)
          do {
            var c = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            this_0.append_uppzia_k$(board[r_0][c]).append_58al37_k$(_Char___init__impl__6a9atx(44));
          }
           while (inductionVariable_0 < 14);
      }
       while (inductionVariable < 9);
    return this_0.toString();
  }
  function rookLineGoalShotControlledByDefenderKing($this, board, blackSide, shot) {
    if (!isGoalShot($this, blackSide, board[shot.er_1][shot.ec_1]))
      return false;
    var base = stripBall($this, shot.piece_1);
    var rook = blackSide ? 8 : 3;
    var queen = blackSide ? 12 : 7;
    if (!(base === rook) && !(base === queen))
      return false;
    if (!(shot.sr_1 === shot.er_1) && !(shot.sc_1 === shot.ec_1))
      return false;
    var tmp0_elvis_lhs = findSideKing($this, board, !blackSide);
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return false;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var defenderKing = tmp;
    var tmp_0;
    if (blackSide) {
      tmp_0 = (shot.sr_1 === defenderKing.r_1 && shot.sc_1 === (defenderKing.c_1 - 1 | 0));
    } else {
      tmp_0 = (shot.sr_1 === defenderKing.r_1 && shot.sc_1 === (defenderKing.c_1 + 1 | 0));
    }
    return tmp_0;
  }
  function distanceFromGoalMouth($this, row, col, blackGoal) {
    var goalCol = blackGoal ? 13 : 0;
    var rowDistance = row < 3 ? 3 - row | 0 : row > 5 ? row - 5 | 0 : 0;
    return abs(col - goalCol | 0) + rowDistance | 0;
  }
  function preparingAnalyzeChessboard($this, board) {
    var tmp = 0;
    // Inline function 'kotlin.arrayOfNulls' call
    var tmp_0 = fillArrayVal(Array(11), null);
    while (tmp < 11) {
      tmp_0[tmp] = new Int32Array(14);
      tmp = tmp + 1 | 0;
    }
    var weight = tmp_0;
    traverseChessboard($this, board, weight);
    return new ChessboardAnalysis(centerFind($this, weight, true), centerFind($this, weight, false));
  }
  function traverseChessboard($this, board, weight) {
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var r = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop: do {
            var c = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = stripBall($this, board[r][c]);
            var sideWeight = (3 <= value ? value <= 7 : false) ? 2 : (8 <= value ? value <= 12 : false) ? 1 : 0;
            if (sideWeight === 0)
              continue $l$loop;
            var dirs;
            switch (value) {
              case 3:
              case 8:
                dirs = Companion_getInstance_10().rookDirs_1;
                break;
              case 5:
              case 10:
                dirs = Companion_getInstance_10().bishopDirs_1;
                break;
              case 7:
              case 12:
                dirs = plus(Companion_getInstance_10().rookDirs_1, Companion_getInstance_10().bishopDirs_1);
                break;
              case 4:
              case 9:
                dirs = Companion_getInstance_10().knightDirs_1;
                break;
              default:
                dirs = emptyList();
                break;
            }
            var maxStep;
            switch (value) {
              case 7:
              case 12:
                maxStep = 4;
                break;
              case 4:
              case 9:
                maxStep = 1;
                break;
              default:
                maxStep = 3;
                break;
            }
            var _iterator__ex2g4s = dirs.iterator_jk1svi_k$();
            while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
              var _destruct__k2r9zo = _iterator__ex2g4s.next_20eer_k$();
              var dr = _destruct__k2r9zo.component1_7eebsc_k$();
              var dc = _destruct__k2r9zo.component2_7eebsb_k$();
              var inductionVariable_1 = 1;
              if (inductionVariable_1 <= maxStep)
                $l$loop_2: do {
                  var step = inductionVariable_1;
                  inductionVariable_1 = inductionVariable_1 + 1 | 0;
                  var nr = r + imul(dr, step) | 0;
                  var nc = c + imul(dc, step) | 0;
                  if (!(0 <= nr ? nr < 9 : false) || !(0 <= nc ? nc < 14 : false))
                    break $l$loop_2;
                  if (!isEmptyCell($this, board[nr][nc]))
                    break $l$loop_2;
                  var _array__4zh2yp = weight[nr];
                  _array__4zh2yp[nc] = _array__4zh2yp[nc] + sideWeight | 0;
                  if (value === 4 || value === 9)
                    break $l$loop_2;
                }
                 while (!(step === maxStep));
            }
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
  }
  function centerFind($this, weight, wantMax) {
    // Inline function 'kotlin.collections.mutableListOf' call
    var candidates = ArrayList_init_$Create$();
    var chosenValue = wantMax ? -2147483648 : 2147483647;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var r = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 5;
        if (inductionVariable_0 <= 8)
          do {
            var c = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var value = weight[r][c];
            if (wantMax && value > chosenValue || (!wantMax && (1 <= value ? value < chosenValue : false))) {
              chosenValue = value;
              candidates.clear_j9egeb_k$();
              // Inline function 'kotlin.collections.plusAssign' call
              var element = new Cell(r, c);
              candidates.add_utx5q5_k$(element);
            } else if (wantMax && value === chosenValue || (!wantMax && value > 0 && value === chosenValue)) {
              // Inline function 'kotlin.collections.plusAssign' call
              var element_0 = new Cell(r, c);
              candidates.add_utx5q5_k$(element_0);
            }
          }
           while (inductionVariable_0 <= 8);
      }
       while (inductionVariable < 9);
    return randomOrNull(candidates, $this.random_1);
  }
  function chooseBlackLayoutCell($this, board, piece, sourceCol, profile) {
    return bestLayoutCell($this, board, CppSoftwareAiPort$chooseBlackLayoutCell$lambda($this, board, piece, sourceCol, profile));
  }
  function chooseWhiteAutoLayoutCell($this, board, piece, sourceCol) {
    return bestLayoutCell($this, board, CppSoftwareAiPort$chooseWhiteAutoLayoutCell$lambda($this, board, piece, sourceCol));
  }
  function bestLayoutCell($this, board, scoreFn) {
    // Inline function 'kotlin.collections.mutableListOf' call
    var scored = ArrayList_init_$Create$();
    var bestScore = -536870912;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var r = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop: do {
            var c = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var score = scoreFn(r, c);
            if (score <= -268435456)
              continue $l$loop;
            // Inline function 'kotlin.collections.plusAssign' call
            var element = to(new Cell(r, c), score);
            scored.add_utx5q5_k$(element);
            // Inline function 'kotlin.math.max' call
            var a = bestScore;
            bestScore = Math.max(a, score);
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return chooseNearBest($this, scored, bestScore < 100 ? 12 : 18);
  }
  function blackLayoutScore($this, board, piece, sourceCol, r, c, profile) {
    if (!isEmptyBoardCell($this, board, r, c) || !blackLayoutCellAllowed($this, piece, r, c, profile))
      return -536870912;
    if (piece === 11) {
      var score = c === 12 ? 46 : 38;
      if (r === 4)
        score = score + 28 | 0;
      if (r === 3 || r === 5)
        score = score + 24 | 0;
      score = score - imul(abs(r - 4 | 0), 5) | 0;
      var tmp = score;
      // Inline function 'kotlin.math.max' call
      var b = 4 - nearestPieceDistance($this, board, true, r, c) | 0;
      var tmp$ret$0 = Math.max(0, b);
      score = tmp - imul(tmp$ret$0, 8) | 0;
      if (profile.equals(LayoutProfile_OFFENSIVE_getInstance()) && c === 11)
        score = score + 8 | 0;
      return score;
    }
    var score_0 = 0;
    if (profile.equals(LayoutProfile_OFFENSIVE_getInstance())) {
      score_0 = score_0 + imul(13 - c | 0, 8) | 0;
      if ((piece === 9 || piece === 12) && (5 <= c ? c <= 8 : false))
        score_0 = score_0 + 42 | 0;
      if (!(piece === 9) && !(piece === 12) && (c === 9 || c === 10))
        score_0 = score_0 + 28 | 0;
      var tmp_0 = score_0;
      // Inline function 'kotlin.math.max' call
      var b_0 = 10 - nearestPieceDistance($this, board, true, r, c) | 0;
      var tmp$ret$1 = Math.max(0, b_0);
      score_0 = tmp_0 + imul(tmp$ret$1, 4) | 0;
    } else {
      score_0 = score_0 + imul(c, 7) | 0;
      if (9 <= c ? c <= 11 : false)
        score_0 = score_0 + 30 | 0;
      var tmp_1 = score_0;
      // Inline function 'kotlin.math.max' call
      var b_1 = 8 - nearestPieceDistance($this, board, true, r, c) | 0;
      var tmp$ret$2 = Math.max(0, b_1);
      score_0 = tmp_1 + imul(tmp$ret$2, 2) | 0;
    }
    score_0 = score_0 - imul(abs(r - 4 | 0), 8) | 0;
    switch (piece) {
      case 8:
        score_0 = score_0 + openLineScore($this, board, r, c, false) | 0;
        score_0 = score_0 + blackRookSpacingScore($this, board, r, c) | 0;
        if (3 <= r ? r <= 5 : false)
          score_0 = score_0 + 15 | 0;
        break;
      case 10:
        if (hasSameColorOwnBishop($this, board, true, r, c))
          return -536870912;
        if (!hasOwnBishop($this, board, true) && !(baseCellState($this, r, c) === baseCellState($this, 10, sourceCol)))
          return -536870912;
        score_0 = score_0 + openLineScore($this, board, r, c, true) | 0;
        if (c === 9 || c === 10)
          score_0 = score_0 + 18 | 0;
        break;
      case 9:
        if (5 <= c ? c <= 8 : false)
          score_0 = score_0 + 40 | 0;
        if (2 <= r ? r <= 6 : false)
          score_0 = score_0 + 20 | 0;
        break;
      case 12:
        score_0 = score_0 + (openLineScore($this, board, r, c, false) + openLineScore($this, board, r, c, true) | 0) | 0;
        if (5 <= c ? c <= 8 : false)
          score_0 = score_0 + 28 | 0;
        if (3 <= r ? r <= 5 : false)
          score_0 = score_0 + 22 | 0;
        break;
    }
    score_0 = score_0 + layoutPassPointScore($this, board, true, piece, r, c) | 0;
    switch (piece) {
      case 9:
      case 12:
      case 8:
        score_0 = score_0 + whiteLineBlockScore($this, board, r, c) | 0;
        break;
    }
    return score_0;
  }
  function whiteAutoLayoutScore($this, board, piece, sourceCol, r, c) {
    if (!isEmptyBoardCell($this, board, r, c) || !whiteLayoutCellAllowed($this, piece, r, c))
      return -536870912;
    var tmp = imul(13 - c | 0, 6) - imul(abs(r - 4 | 0), 8) | 0;
    // Inline function 'kotlin.math.max' call
    var b = 8 - nearestPieceDistance($this, board, false, r, c) | 0;
    var tmp$ret$0 = Math.max(0, b);
    var score = tmp + imul(tmp$ret$0, 2) | 0;
    switch (piece) {
      case 6:
        if (c <= 2)
          score = score + 30 | 0;
        if (3 <= r ? r <= 5 : false)
          score = score + 35 | 0;
        break;
      case 3:
        score = score + openLineScore($this, board, r, c, false) | 0;
        if (c === 3 || c === 4)
          score = score + 22 | 0;
        break;
      case 5:
        if (hasSameColorOwnBishop($this, board, false, r, c))
          return -536870912;
        if (!hasOwnBishop($this, board, false) && !(baseCellState($this, r, c) === baseCellState($this, 9, sourceCol)))
          return -536870912;
        score = score + openLineScore($this, board, r, c, true) | 0;
        if (c === 3 || c === 4)
          score = score + 18 | 0;
        break;
      case 4:
        if (5 <= c ? c <= 8 : false)
          score = score + 36 | 0;
        if (2 <= r ? r <= 6 : false)
          score = score + 20 | 0;
        break;
      case 7:
        score = score + (openLineScore($this, board, r, c, false) + openLineScore($this, board, r, c, true) | 0) | 0;
        if (5 <= c ? c <= 8 : false)
          score = score + 26 | 0;
        if (3 <= r ? r <= 5 : false)
          score = score + 22 | 0;
        break;
    }
    return score;
  }
  function blackLayoutCellAllowed($this, piece, r, c, profile) {
    if (!(0 <= r ? r < 9 : false) || !(1 <= c ? c < 13 : false))
      return false;
    if (piece === 11)
      return 11 <= c ? c <= 12 : false;
    if (piece === 9 || piece === 12)
      return 5 <= c ? c <= 8 : false;
    return c >= 9;
  }
  function whiteLayoutCellAllowed($this, piece, r, c) {
    return (0 <= r ? r < 9 : false) && (1 <= c ? c < 13 : false) && (piece === 4 || piece === 7 ? c <= 8 : c <= 4);
  }
  function openLineScore($this, board, r, c, diagonal) {
    var score = 0;
    var dirs = diagonal ? Companion_getInstance_10().bishopDirs_1 : Companion_getInstance_10().rookDirs_1;
    var _iterator__ex2g4s = dirs.iterator_jk1svi_k$();
    while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
      var _destruct__k2r9zo = _iterator__ex2g4s.next_20eer_k$();
      var dr = _destruct__k2r9zo.component1_7eebsc_k$();
      var dc = _destruct__k2r9zo.component2_7eebsb_k$();
      var inductionVariable = 1;
      if (inductionVariable <= 4)
        $l$loop: do {
          var step = inductionVariable;
          inductionVariable = inductionVariable + 1 | 0;
          var nr = r + imul(dr, step) | 0;
          var nc = c + imul(dc, step) | 0;
          if (!(0 <= nr ? nr < 9 : false) || !(1 <= nc ? nc < 13 : false) || !isEmptyBoardCell($this, board, nr, nc))
            break $l$loop;
          score = score + 2 | 0;
        }
         while (inductionVariable <= 4);
    }
    return score;
  }
  function blackRookSpacingScore($this, board, r, c) {
    var hasSameFile = false;
    var hasSameRank = false;
    var hasDifferent = false;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var rr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop: do {
            var cc = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            if (!(board[rr][cc] === 8))
              continue $l$loop;
            if (cc === c)
              hasSameFile = true;
            if (rr === r)
              hasSameRank = true;
            if (!(rr === r) && !(cc === c))
              hasDifferent = true;
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    var score;
    switch (c) {
      case 9:
      case 10:
        score = 34;
        break;
      default:
        score = 0;
        break;
    }
    if (hasSameFile)
      score = score - 45 | 0;
    if (hasSameRank)
      score = score - 30 | 0;
    if (hasDifferent)
      score = score + 48 | 0;
    if (2 <= r ? r <= 6 : false)
      score = score + 10 | 0;
    return score;
  }
  function layoutPassPointScore($this, board, blackSide, piece, r, c) {
    if (!(piece === 9) && !(piece === 12))
      return 0;
    var score = 0;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var ar = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop: do {
            var ac = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var ally = board[ar][ac];
            if (!isOwnPiece($this, ally, blackSide))
              continue $l$loop;
            if (canSideKick($this, board, blackSide, ally, ar, ac, r, c, 2))
              score = score + ((32 - abs(ar - r | 0) | 0) - abs(ac - c | 0) | 0) | 0;
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return score;
  }
  function whiteLineBlockScore($this, board, r, c) {
    var score = 0;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var er = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          $l$loop: do {
            var ec = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var enemy = board[er][ec];
            if (!isWhitePiece($this, enemy))
              continue $l$loop;
            var dr = r - er | 0;
            var dc = c - ec | 0;
            var adr = abs(dr);
            var adc = abs(dc);
            var tmp;
            if (dr === 0 || dc === 0) {
              // Inline function 'kotlin.math.max' call
              tmp = Math.max(adr, adc) <= 4;
            } else {
              tmp = false;
            }
            var rookLine = tmp;
            var bishopLine = adr === adc && adr <= 4;
            var blocks;
            switch (enemy) {
              case 3:
                blocks = rookLine;
                break;
              case 5:
                blocks = bishopLine;
                break;
              case 7:
                blocks = rookLine || bishopLine;
                break;
              default:
                blocks = false;
                break;
            }
            if (blocks) {
              var tmp_0 = score;
              // Inline function 'kotlin.math.max' call
              // Inline function 'kotlin.math.max' call
              var b = 5 - Math.max(adr, adc) | 0;
              var tmp$ret$2 = Math.max(0, b);
              score = tmp_0 + (18 + imul(tmp$ret$2, 3) | 0) | 0;
            }
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return score;
  }
  function nearestPieceDistance($this, board, white, r, c) {
    var best = 99;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var rr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          do {
            var cc = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var v = board[rr][cc];
            if (white && isWhitePiece($this, v) || (!white && isBlackPiece($this, v))) {
              // Inline function 'kotlin.math.min' call
              var a = best;
              var b = manhattan($this, rr, cc, r, c);
              best = Math.min(a, b);
            }
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return best;
  }
  function hasSameColorOwnBishop($this, board, blackSide, r, c) {
    var bishop = blackSide ? 10 : 5;
    var parity = (r + c | 0) % 2 | 0;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var rr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          do {
            var cc = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            if (board[rr][cc] === bishop && ((rr + cc | 0) % 2 | 0) === parity)
              return true;
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return false;
  }
  function hasOwnBishop($this, board, blackSide) {
    var bishop = blackSide ? 10 : 5;
    var inductionVariable = 0;
    if (inductionVariable < 9)
      do {
        var rr = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 < 13)
          do {
            var cc = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            if (board[rr][cc] === bishop)
              return true;
          }
           while (inductionVariable_0 < 13);
      }
       while (inductionVariable < 9);
    return false;
  }
  function targetDanger($this, board, r, c) {
    return countSideLooseBallAccess($this, board, false, r, c, 0, true) - countSideLooseBallAccess($this, board, true, r, c, 0, true) | 0;
  }
  function toMatrix($this, board) {
    var tmp = 0;
    // Inline function 'kotlin.arrayOfNulls' call
    var tmp_0 = fillArrayVal(Array(11), null);
    while (tmp < 11) {
      tmp_0[tmp] = new Int32Array(14);
      tmp = tmp + 1 | 0;
    }
    var matrix = tmp_0;
    var inductionVariable = 0;
    if (inductionVariable < 11)
      do {
        var r = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 0;
        if (inductionVariable_0 < 14)
          do {
            var c = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var pos = new Position(r, c);
            var square = board.get_vahm3r_k$(pos);
            var tmp_1 = matrix[r];
            var tmp_2;
            if (!(square.piece_1 == null)) {
              tmp_2 = valueForPiece($this, square.piece_1);
            } else if (square.looseBall_1) {
              tmp_2 = 17;
            } else {
              var tmp_3;
              switch (square.terrain_1.ordinal_1) {
                case 1:
                  tmp_3 = 1;
                  break;
                case 2:
                  tmp_3 = 2;
                  break;
                case 3:
                  tmp_3 = 15;
                  break;
                case 4:
                  tmp_3 = 16;
                  break;
                case 5:
                case 0:
                  tmp_3 = 0;
                  break;
                default:
                  noWhenBranchMatchedException();
                  break;
              }
              tmp_2 = tmp_3;
            }
            tmp_1[c] = tmp_2;
          }
           while (inductionVariable_0 < 14);
      }
       while (inductionVariable < 11);
    return matrix;
  }
  function mirrorToBlackMatrix($this, board) {
    return mirrorMatrix($this, toMatrix($this, board));
  }
  function mirrorMatrix($this, board) {
    var tmp = 0;
    // Inline function 'kotlin.arrayOfNulls' call
    var tmp_0 = fillArrayVal(Array(11), null);
    while (tmp < 11) {
      tmp_0[tmp] = new Int32Array(14);
      tmp = tmp + 1 | 0;
    }
    var result = tmp_0;
    var inductionVariable = 0;
    if (inductionVariable < 11)
      do {
        var r = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 0;
        if (inductionVariable_0 < 14)
          do {
            var c = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            result[r][13 - c | 0] = swapColor($this, board[r][c]);
          }
           while (inductionVariable_0 < 14);
      }
       while (inductionVariable < 11);
    return result;
  }
  function swapColor($this, value) {
    return value === 15 ? 16 : value === 16 ? 15 : (3 <= value ? value <= 7 : false) ? value + 5 | 0 : (8 <= value ? value <= 12 : false) ? value - 5 | 0 : value > 17 ? swapColor($this, value - 17 | 0) + 17 | 0 : value;
  }
  function valueForPiece($this, piece) {
    var tmp;
    switch (piece.kind_1.ordinal_1) {
      case 0:
        tmp = piece.side_1.equals(Side_WHITE_getInstance()) ? 3 : 8;
        break;
      case 1:
        tmp = piece.side_1.equals(Side_WHITE_getInstance()) ? 4 : 9;
        break;
      case 2:
        tmp = piece.side_1.equals(Side_WHITE_getInstance()) ? 5 : 10;
        break;
      case 3:
        tmp = piece.side_1.equals(Side_WHITE_getInstance()) ? 6 : 11;
        break;
      case 4:
        tmp = piece.side_1.equals(Side_WHITE_getInstance()) ? 7 : 12;
        break;
      default:
        noWhenBranchMatchedException();
        break;
    }
    var base = tmp;
    return base + (piece.hasBall_1 ? 17 : 0) | 0;
  }
  function toAction(_this__u8e3s4, $this) {
    return _this__u8e3s4.type_1.equals(MoveType_KICK_getInstance()) ? new Kick(new Position(_this__u8e3s4.sr_1, _this__u8e3s4.sc_1), new Position(_this__u8e3s4.er_1, _this__u8e3s4.ec_1)) : new Move(new Position(_this__u8e3s4.sr_1, _this__u8e3s4.sc_1), new Position(_this__u8e3s4.er_1, _this__u8e3s4.ec_1));
  }
  function mirrorBack(_this__u8e3s4, $this) {
    return _this__u8e3s4.copy$default_e79q0j_k$(VOID, _this__u8e3s4.sr_1, 13 - _this__u8e3s4.sc_1 | 0, _this__u8e3s4.er_1, 13 - _this__u8e3s4.ec_1 | 0, swapColor($this, _this__u8e3s4.piece_1));
  }
  function manhattan($this, r1, c1, r2, c2) {
    return abs(r1 - r2 | 0) + abs(c1 - c2 | 0) | 0;
  }
  function isAdjacentEight($this, r1, c1, r2, c2) {
    // Inline function 'kotlin.math.max' call
    var a = abs(r1 - r2 | 0);
    var b = abs(c1 - c2 | 0);
    return Math.max(a, b) <= 1;
  }
  function sideHasMoveStepRemaining($this, blackSide, turns) {
    return blackSide ? (turns % 4 | 0) === 2 || (turns % 4 | 0) === 3 : (turns % 4 | 0) === 0 || (turns % 4 | 0) === 1;
  }
  function forwardProgressForSide($this, blackSide, fromCol, toCol) {
    return blackSide ? fromCol - toCol | 0 : toCol - fromCol | 0;
  }
  function baseCellState($this, r, c) {
    return (((r + c | 0) + 1 | 0) % 2 | 0) + 1 | 0;
  }
  function isEmptyCell($this, value) {
    return value === 1 || value === 2;
  }
  function isBoardTargetForMove($this, value) {
    switch (value) {
      case 1:
      case 2:
        return true;
      default:
        return value === 17;
    }
  }
  function isEmptyBoardCell($this, board, r, c) {
    return isEmptyCell($this, board[r][c]);
  }
  function stripBall($this, value) {
    return value > 17 ? value - 17 | 0 : value;
  }
  function isWhitePiece($this, value) {
    return 3 <= value ? value <= 7 : false;
  }
  function isBlackPiece($this, value) {
    return 8 <= value ? value <= 12 : false;
  }
  function isWhiteBallPiece($this, value) {
    var tmp;
    if (value > 17) {
      var containsArg = stripBall($this, value);
      tmp = 3 <= containsArg ? containsArg <= 7 : false;
    } else {
      tmp = false;
    }
    return tmp;
  }
  function isBlackBallPiece($this, value) {
    var tmp;
    if (value > 17) {
      var containsArg = stripBall($this, value);
      tmp = 8 <= containsArg ? containsArg <= 12 : false;
    } else {
      tmp = false;
    }
    return tmp;
  }
  function isOwnPiece($this, value, blackSide) {
    return blackSide ? isBlackPiece($this, value) : isWhitePiece($this, value);
  }
  function isEnemyPiece($this, value, blackSide) {
    return blackSide ? isWhitePiece($this, value) : isBlackPiece($this, value);
  }
  function isGoalShot($this, blackSide, target) {
    return blackSide ? target === 15 : target === 16;
  }
  function lineLike($this, sr, sc, er, ec) {
    return sr === er || sc === ec || abs(er - sr | 0) === abs(ec - sc | 0);
  }
  function step($this, delta) {
    return delta > 0 ? 1 : delta < 0 ? -1 : 0;
  }
  function rootSearchDepth($this) {
    return $this.fastMode_1 ? 2 : 3;
  }
  function carrySearchDepth($this) {
    return $this.fastMode_1 ? 1 : 2;
  }
  function generatedMoveLimit($this) {
    return $this.fastMode_1 ? 28 : 64;
  }
  function searchMoveLimit($this, depth) {
    var tmp;
    if ($this.fastMode_1) {
      tmp = depth >= 2 ? 8 : 10;
    } else {
      tmp = depth >= 3 ? 18 : 24;
    }
    return tmp;
  }
  function searchVarietyWindow($this, bestScore) {
    return bestScore >= 180000 ? 0 : bestScore >= 80000 ? 3500 : bestScore >= 20000 ? 2000 : 1200;
  }
  function chooseNearBest($this, scored, window_0) {
    if (scored.isEmpty_y1axqb_k$())
      return null;
    // Inline function 'kotlin.collections.maxOf' call
    var iterator = scored.iterator_jk1svi_k$();
    if (!iterator.hasNext_bitz1p_k$())
      throw NoSuchElementException_init_$Create$();
    // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.chooseNearBest.<anonymous>' call
    var maxValue = iterator.next_20eer_k$().second_1;
    while (iterator.hasNext_bitz1p_k$()) {
      // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.chooseNearBest.<anonymous>' call
      var v = iterator.next_20eer_k$().second_1;
      if (compareTo(maxValue, v) < 0) {
        maxValue = v;
      }
    }
    var best = maxValue;
    // Inline function 'kotlin.collections.filter' call
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var tmp0_iterator = scored.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var element = tmp0_iterator.next_20eer_k$();
      // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.chooseNearBest.<anonymous>' call
      if (element.second_1 >= (best - window_0 | 0)) {
        destination.add_utx5q5_k$(element);
      }
    }
    var candidates = destination;
    return random(candidates, $this.random_1).first_1;
  }
  function pieceValueForEval($this, piece) {
    switch (stripBall($this, piece)) {
      case 3:
      case 8:
        return 900;
      case 7:
      case 12:
        return 950;
      case 5:
      case 10:
      case 4:
      case 9:
        return 520;
      case 6:
      case 11:
        return 1200;
      default:
        return 0;
    }
  }
  function receiverPiecePassBase($this, basePiece) {
    switch (basePiece) {
      case 12:
      case 7:
        return 16000;
      case 8:
      case 3:
      case 10:
      case 5:
        return 13500;
      case 9:
      case 4:
        return 12000;
      case 11:
      case 6:
        return 6500;
      default:
        return 9000;
    }
  }
  function directLooseBallAccessWeight($this, base) {
    switch (base) {
      case 12:
      case 7:
        return 7;
      case 9:
      case 4:
        return 6;
      case 8:
      case 3:
      case 10:
      case 5:
        return 5;
      case 11:
      case 6:
        return 3;
      default:
        return 2;
    }
  }
  function pathLooseBallAccessWeight($this, base) {
    switch (base) {
      case 12:
      case 7:
        return 8;
      case 8:
      case 3:
      case 10:
      case 5:
        return 6;
      default:
        return 1;
    }
  }
  function copyOfMatrix(_this__u8e3s4, $this) {
    var tmp = 0;
    var tmp_0 = _this__u8e3s4.length;
    // Inline function 'kotlin.arrayOfNulls' call
    var tmp_1 = fillArrayVal(Array(tmp_0), null);
    while (tmp < tmp_0) {
      var tmp_2 = tmp;
      // Inline function 'kotlin.collections.copyOf' call
      // Inline function 'kotlin.js.asDynamic' call
      tmp_1[tmp_2] = _this__u8e3s4[tmp_2].slice();
      tmp = tmp + 1 | 0;
    }
    return tmp_1;
  }
  function Companion_10() {
    Companion_instance_10 = this;
    this.ROWS_1 = 11;
    this.COLS_1 = 14;
    this.PLAY_ROWS_1 = 9;
    this.EMPTY_1 = 0;
    this.LIGHT_1 = 1;
    this.DARK_1 = 2;
    this.W_ROOK_1 = 3;
    this.W_KNIGHT_1 = 4;
    this.W_BISHOP_1 = 5;
    this.W_KING_1 = 6;
    this.W_QUEEN_1 = 7;
    this.B_ROOK_1 = 8;
    this.B_KNIGHT_1 = 9;
    this.B_BISHOP_1 = 10;
    this.B_KING_1 = 11;
    this.B_QUEEN_1 = 12;
    this.W_GOAL_1 = 15;
    this.B_GOAL_1 = 16;
    this.BALL_1 = 17;
    this.POSITION_HISTORY_LIMIT_1 = 48;
    this.REPEATED_POSITION_PENALTY_1 = 170000;
    this.REPEATED_POSITION_EXTRA_1 = 90000;
    this.HELD_BALL_ENEMY_KING_ZONE_PENALTY_1 = 320000;
    this.rookDirs_1 = listOf_0([to(-1, 0), to(1, 0), to(0, -1), to(0, 1)]);
    this.bishopDirs_1 = listOf_0([to(-1, -1), to(-1, 1), to(1, -1), to(1, 1)]);
    this.knightDirs_1 = listOf_0([to(-2, -1), to(-2, 1), to(-1, -2), to(-1, 2), to(1, -2), to(1, 2), to(2, -1), to(2, 1)]);
  }
  var Companion_instance_10;
  function Companion_getInstance_10() {
    if (Companion_instance_10 == null)
      new Companion_10();
    return Companion_instance_10;
  }
  function sam$kotlin_Comparator$0(function_0) {
    this.function_1 = function_0;
  }
  protoOf(sam$kotlin_Comparator$0).compare_bczr_k$ = function (a, b) {
    return this.function_1(a, b);
  };
  protoOf(sam$kotlin_Comparator$0).compare = function (a, b) {
    return this.compare_bczr_k$(a, b);
  };
  protoOf(sam$kotlin_Comparator$0).getFunctionDelegate_jtodtf_k$ = function () {
    return this.function_1;
  };
  protoOf(sam$kotlin_Comparator$0).equals = function (other) {
    var tmp;
    if (!(other == null) ? isInterface(other, Comparator) : false) {
      var tmp_0;
      if (!(other == null) ? isInterface(other, FunctionAdapter) : false) {
        tmp_0 = equals(this.getFunctionDelegate_jtodtf_k$(), other.getFunctionDelegate_jtodtf_k$());
      } else {
        tmp_0 = false;
      }
      tmp = tmp_0;
    } else {
      tmp = false;
    }
    return tmp;
  };
  protoOf(sam$kotlin_Comparator$0).hashCode = function () {
    return hashCode(this.getFunctionDelegate_jtodtf_k$());
  };
  function CppSoftwareAiPort$chooseBallPlacement$lambda(it) {
    return new PlaceBall(it);
  }
  function CppSoftwareAiPort$chooseBallPlacement$lambda_0($state) {
    return function (it) {
      return ChessballRules_instance.apply_drv72p_k$($state, it).get_accepted_3q6ttc_k$();
    };
  }
  function CppSoftwareAiPort$chooseBallPlacement$lambda_1(this$0, $state) {
    return function (it) {
      return to(it, -targetDanger(this$0, toMatrix(this$0, ChessballRules_instance.apply_drv72p_k$($state, it).state_1.board_1), it.at_1.row_1, it.at_1.col_1) | 0);
    };
  }
  function CppSoftwareAiPort$legalLayouts$lambda($state, this$0) {
    return function (it) {
      var tmp;
      if ($state.board_1.get_vahm3r_k$(it).terrain_1.equals(Terrain_STAGING_getInstance())) {
        var tmp0_safe_receiver = $state.board_1.get_vahm3r_k$(it).piece_1;
        tmp = equals(tmp0_safe_receiver == null ? null : tmp0_safe_receiver.side_1, this$0.realSide_1);
      } else {
        tmp = false;
      }
      return tmp;
    };
  }
  function CppSoftwareAiPort$legalLayouts$lambda$lambda($from) {
    return function (to) {
      return new Layout($from, to);
    };
  }
  function CppSoftwareAiPort$legalLayouts$lambda$lambda_0($state) {
    return function (it) {
      return ChessballRules_instance.apply_drv72p_k$($state, it).get_accepted_3q6ttc_k$();
    };
  }
  function CppSoftwareAiPort$legalLayouts$lambda_0($state) {
    return function (from) {
      var tmp = $state.board_1.positions_s8dgfe_k$();
      var tmp_0 = map(tmp, CppSoftwareAiPort$legalLayouts$lambda$lambda(from));
      return filter(tmp_0, CppSoftwareAiPort$legalLayouts$lambda$lambda_0($state));
    };
  }
  function CppSoftwareAiPort$generateSideMoves$lambda(a, b) {
    // Inline function 'kotlin.comparisons.compareValuesBy' call
    // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.generateSideMoves.<anonymous>' call
    var tmp = b.score_1;
    // Inline function 'com.xiech.chessball.core.CppSoftwareAiPort.generateSideMoves.<anonymous>' call
    var tmp$ret$1 = a.score_1;
    return compareValues(tmp, tmp$ret$1);
  }
  function CppSoftwareAiPort$chooseBlackLayoutCell$lambda(this$0, $board, $piece, $sourceCol, $profile) {
    return function (r, c) {
      return blackLayoutScore(this$0, $board, $piece, $sourceCol, r, c, $profile);
    };
  }
  function CppSoftwareAiPort$chooseWhiteAutoLayoutCell$lambda(this$0, $board, $piece, $sourceCol) {
    return function (r, c) {
      return whiteAutoLayoutScore(this$0, $board, $piece, $sourceCol, r, c);
    };
  }
  function CppSoftwareAiPort(realSide, aggressiveLayout, random, fastMode, weights) {
    Companion_getInstance_10();
    this.realSide_1 = realSide;
    this.aggressiveLayout_1 = aggressiveLayout;
    this.random_1 = random;
    this.fastMode_1 = fastMode;
    this.weights_1 = weights;
    this.memory_1 = new AiKickMemory();
  }
  protoOf(CppSoftwareAiPort).chooseAction_pw5u4y_k$ = function (state) {
    var tmp;
    switch (state.phase_1.ordinal_1) {
      case 0:
        tmp = chooseLayout(this, state);
        break;
      case 1:
        tmp = chooseBallPlacement(this, state);
        break;
      case 2:
        tmp = choosePlayAction(this, state);
        break;
      case 3:
        tmp = null;
        break;
      default:
        noWhenBranchMatchedException();
        break;
    }
    return tmp;
  };
  var MoveType_MOVE_instance;
  var MoveType_KICK_instance;
  var MoveType_entriesInitialized;
  function MoveType_initEntries() {
    if (MoveType_entriesInitialized)
      return Unit_instance;
    MoveType_entriesInitialized = true;
    MoveType_MOVE_instance = new MoveType('MOVE', 0);
    MoveType_KICK_instance = new MoveType('KICK', 1);
  }
  function MoveType(name, ordinal) {
    Enum.call(this, name, ordinal);
  }
  var LayoutProfile_DEFENSIVE_instance;
  var LayoutProfile_OFFENSIVE_instance;
  var LayoutProfile_entriesInitialized;
  function LayoutProfile_initEntries() {
    if (LayoutProfile_entriesInitialized)
      return Unit_instance;
    LayoutProfile_entriesInitialized = true;
    LayoutProfile_DEFENSIVE_instance = new LayoutProfile('DEFENSIVE', 0);
    LayoutProfile_OFFENSIVE_instance = new LayoutProfile('OFFENSIVE', 1);
  }
  function LayoutProfile(name, ordinal) {
    Enum.call(this, name, ordinal);
  }
  function SearchMove(type, sr, sc, er, ec, piece, score) {
    this.type_1 = type;
    this.sr_1 = sr;
    this.sc_1 = sc;
    this.er_1 = er;
    this.ec_1 = ec;
    this.piece_1 = piece;
    this.score_1 = score;
  }
  protoOf(SearchMove).copy_4vj2ib_k$ = function (type, sr, sc, er, ec, piece, score) {
    return new SearchMove(type, sr, sc, er, ec, piece, score);
  };
  protoOf(SearchMove).copy$default_e79q0j_k$ = function (type, sr, sc, er, ec, piece, score, $super) {
    type = type === VOID ? this.type_1 : type;
    sr = sr === VOID ? this.sr_1 : sr;
    sc = sc === VOID ? this.sc_1 : sc;
    er = er === VOID ? this.er_1 : er;
    ec = ec === VOID ? this.ec_1 : ec;
    piece = piece === VOID ? this.piece_1 : piece;
    score = score === VOID ? this.score_1 : score;
    return $super === VOID ? this.copy_4vj2ib_k$(type, sr, sc, er, ec, piece, score) : $super.copy_4vj2ib_k$.call(this, type, sr, sc, er, ec, piece, score);
  };
  protoOf(SearchMove).toString = function () {
    return 'SearchMove(type=' + this.type_1.toString() + ', sr=' + this.sr_1 + ', sc=' + this.sc_1 + ', er=' + this.er_1 + ', ec=' + this.ec_1 + ', piece=' + this.piece_1 + ', score=' + this.score_1 + ')';
  };
  protoOf(SearchMove).hashCode = function () {
    var result = this.type_1.hashCode();
    result = imul(result, 31) + this.sr_1 | 0;
    result = imul(result, 31) + this.sc_1 | 0;
    result = imul(result, 31) + this.er_1 | 0;
    result = imul(result, 31) + this.ec_1 | 0;
    result = imul(result, 31) + this.piece_1 | 0;
    result = imul(result, 31) + this.score_1 | 0;
    return result;
  };
  protoOf(SearchMove).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof SearchMove))
      return false;
    var tmp0_other_with_cast = other instanceof SearchMove ? other : THROW_CCE();
    if (!this.type_1.equals(tmp0_other_with_cast.type_1))
      return false;
    if (!(this.sr_1 === tmp0_other_with_cast.sr_1))
      return false;
    if (!(this.sc_1 === tmp0_other_with_cast.sc_1))
      return false;
    if (!(this.er_1 === tmp0_other_with_cast.er_1))
      return false;
    if (!(this.ec_1 === tmp0_other_with_cast.ec_1))
      return false;
    if (!(this.piece_1 === tmp0_other_with_cast.piece_1))
      return false;
    if (!(this.score_1 === tmp0_other_with_cast.score_1))
      return false;
    return true;
  };
  function BallInfo(row, col, loose, blackHas, whiteHas) {
    this.row_1 = row;
    this.col_1 = col;
    this.loose_1 = loose;
    this.blackHas_1 = blackHas;
    this.whiteHas_1 = whiteHas;
  }
  protoOf(BallInfo).toString = function () {
    return 'BallInfo(row=' + this.row_1 + ', col=' + this.col_1 + ', loose=' + this.loose_1 + ', blackHas=' + this.blackHas_1 + ', whiteHas=' + this.whiteHas_1 + ')';
  };
  protoOf(BallInfo).hashCode = function () {
    var result = this.row_1;
    result = imul(result, 31) + this.col_1 | 0;
    result = imul(result, 31) + getBooleanHashCode(this.loose_1) | 0;
    result = imul(result, 31) + getBooleanHashCode(this.blackHas_1) | 0;
    result = imul(result, 31) + getBooleanHashCode(this.whiteHas_1) | 0;
    return result;
  };
  protoOf(BallInfo).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof BallInfo))
      return false;
    var tmp0_other_with_cast = other instanceof BallInfo ? other : THROW_CCE();
    if (!(this.row_1 === tmp0_other_with_cast.row_1))
      return false;
    if (!(this.col_1 === tmp0_other_with_cast.col_1))
      return false;
    if (!(this.loose_1 === tmp0_other_with_cast.loose_1))
      return false;
    if (!(this.blackHas_1 === tmp0_other_with_cast.blackHas_1))
      return false;
    if (!(this.whiteHas_1 === tmp0_other_with_cast.whiteHas_1))
      return false;
    return true;
  };
  function FoundPiece(r, c, piece) {
    this.r_1 = r;
    this.c_1 = c;
    this.piece_1 = piece;
  }
  protoOf(FoundPiece).toString = function () {
    return 'FoundPiece(r=' + this.r_1 + ', c=' + this.c_1 + ', piece=' + this.piece_1 + ')';
  };
  protoOf(FoundPiece).hashCode = function () {
    var result = this.r_1;
    result = imul(result, 31) + this.c_1 | 0;
    result = imul(result, 31) + this.piece_1 | 0;
    return result;
  };
  protoOf(FoundPiece).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof FoundPiece))
      return false;
    var tmp0_other_with_cast = other instanceof FoundPiece ? other : THROW_CCE();
    if (!(this.r_1 === tmp0_other_with_cast.r_1))
      return false;
    if (!(this.c_1 === tmp0_other_with_cast.c_1))
      return false;
    if (!(this.piece_1 === tmp0_other_with_cast.piece_1))
      return false;
    return true;
  };
  function Cell(r, c) {
    this.r_1 = r;
    this.c_1 = c;
  }
  protoOf(Cell).toString = function () {
    return 'Cell(r=' + this.r_1 + ', c=' + this.c_1 + ')';
  };
  protoOf(Cell).hashCode = function () {
    var result = this.r_1;
    result = imul(result, 31) + this.c_1 | 0;
    return result;
  };
  protoOf(Cell).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof Cell))
      return false;
    var tmp0_other_with_cast = other instanceof Cell ? other : THROW_CCE();
    if (!(this.r_1 === tmp0_other_with_cast.r_1))
      return false;
    if (!(this.c_1 === tmp0_other_with_cast.c_1))
      return false;
    return true;
  };
  function ChessboardAnalysis(maxCell, minCell) {
    this.maxCell_1 = maxCell;
    this.minCell_1 = minCell;
  }
  protoOf(ChessboardAnalysis).toString = function () {
    return 'ChessboardAnalysis(maxCell=' + toString_0(this.maxCell_1) + ', minCell=' + toString_0(this.minCell_1) + ')';
  };
  protoOf(ChessboardAnalysis).hashCode = function () {
    var result = this.maxCell_1 == null ? 0 : this.maxCell_1.hashCode();
    result = imul(result, 31) + (this.minCell_1 == null ? 0 : this.minCell_1.hashCode()) | 0;
    return result;
  };
  protoOf(ChessboardAnalysis).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof ChessboardAnalysis))
      return false;
    var tmp0_other_with_cast = other instanceof ChessboardAnalysis ? other : THROW_CCE();
    if (!equals(this.maxCell_1, tmp0_other_with_cast.maxCell_1))
      return false;
    if (!equals(this.minCell_1, tmp0_other_with_cast.minCell_1))
      return false;
    return true;
  };
  function AiKickMemory() {
    this.fromR_1 = -1;
    this.fromC_1 = -1;
    this.toR_1 = -1;
    this.toC_1 = -1;
    this.consecutiveOwnPasses_1 = 0;
    this.lastHubFromR_1 = -1;
    this.lastHubFromC_1 = -1;
    this.lastHubFromPiece_1 = -1;
    this.lastKingPassToR_1 = -1;
    this.lastKingPassToC_1 = -1;
    this.lastKingPassToPiece_1 = -1;
    this.kingHubCycleCount_1 = 0;
    var tmp = this;
    var tmp_0 = 0;
    var tmp_1 = new Int32Array(6);
    while (tmp_0 < 6) {
      tmp_1[tmp_0] = -1;
      tmp_0 = tmp_0 + 1 | 0;
    }
    tmp.recentOwnPassFromR_1 = tmp_1;
    var tmp_2 = this;
    var tmp_3 = 0;
    var tmp_4 = new Int32Array(6);
    while (tmp_3 < 6) {
      tmp_4[tmp_3] = -1;
      tmp_3 = tmp_3 + 1 | 0;
    }
    tmp_2.recentOwnPassFromC_1 = tmp_4;
    var tmp_5 = this;
    var tmp_6 = 0;
    var tmp_7 = new Int32Array(6);
    while (tmp_6 < 6) {
      tmp_7[tmp_6] = -1;
      tmp_6 = tmp_6 + 1 | 0;
    }
    tmp_5.recentOwnPassToR_1 = tmp_7;
    var tmp_8 = this;
    var tmp_9 = 0;
    var tmp_10 = new Int32Array(6);
    while (tmp_9 < 6) {
      tmp_10[tmp_9] = -1;
      tmp_9 = tmp_9 + 1 | 0;
    }
    tmp_8.recentOwnPassToC_1 = tmp_10;
    var tmp_11 = this;
    var tmp_12 = 0;
    var tmp_13 = new Int32Array(6);
    while (tmp_12 < 6) {
      tmp_13[tmp_12] = -1;
      tmp_12 = tmp_12 + 1 | 0;
    }
    tmp_11.recentOwnPassFromPiece_1 = tmp_13;
    var tmp_14 = this;
    var tmp_15 = 0;
    var tmp_16 = new Int32Array(6);
    while (tmp_15 < 6) {
      tmp_16[tmp_15] = -1;
      tmp_15 = tmp_15 + 1 | 0;
    }
    tmp_14.recentOwnPassToPiece_1 = tmp_16;
    this.recentOwnPassCount_1 = 0;
    this.generalPassCycleCount_1 = 0;
    this.lastPositionSignature_1 = '';
    var tmp_17 = this;
    // Inline function 'kotlin.collections.mutableListOf' call
    tmp_17.positionHistory_1 = ArrayList_init_$Create$();
    var tmp_18 = this;
    // Inline function 'kotlin.collections.mutableMapOf' call
    tmp_18.positionCounts_1 = LinkedHashMap_init_$Create$();
  }
  function layoutSide(board) {
    // Inline function 'kotlin.sequences.count' call
    var count = 0;
    var tmp0_iterator = board.positions_s8dgfe_k$().iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var element = tmp0_iterator.next_20eer_k$();
      // Inline function 'com.xiech.chessball.core.layoutSide.<anonymous>' call
      if (board.get_vahm3r_k$(element).terrain_1.equals(Terrain_STAGING_getInstance()) && !(board.get_vahm3r_k$(element).piece_1 == null)) {
        count = count + 1 | 0;
        checkCountOverflow(count);
      }
    }
    var remaining = count;
    var placed = 16 - remaining | 0;
    return (placed % 4 | 0) === 0 || (placed % 4 | 0) === 1 ? Side_WHITE_getInstance() : Side_BLACK_getInstance();
  }
  function MoveType_MOVE_getInstance() {
    MoveType_initEntries();
    return MoveType_MOVE_instance;
  }
  function MoveType_KICK_getInstance() {
    MoveType_initEntries();
    return MoveType_KICK_instance;
  }
  function LayoutProfile_DEFENSIVE_getInstance() {
    LayoutProfile_initEntries();
    return LayoutProfile_DEFENSIVE_instance;
  }
  function LayoutProfile_OFFENSIVE_getInstance() {
    LayoutProfile_initEntries();
    return LayoutProfile_OFFENSIVE_instance;
  }
  function layout($this, state, action) {
    if (!state.phase_1.equals(GamePhase_LAYOUT_getInstance()))
      return reject($this, state, '\u73B0\u5728\u4E0D\u662F\u5E03\u5C40\u9636\u6BB5\u3002');
    if (!action.from_1.inside_jksphg_k$() || !action.to_1.inside_jksphg_k$())
      return reject($this, state, '\u5750\u6807\u8D8A\u754C\u3002');
    var fromSquare = state.board_1.get_vahm3r_k$(action.from_1);
    var tmp0_elvis_lhs = fromSquare.piece_1;
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return reject($this, state, '\u8BF7\u9009\u62E9\u5F85\u6446\u653E\u68CB\u5B50\u3002');
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var piece = tmp;
    if (!fromSquare.terrain_1.equals(Terrain_STAGING_getInstance()))
      return reject($this, state, '\u5E03\u5C40\u53EA\u80FD\u4ECE\u4E0B\u65B9\u5907\u68CB\u533A\u62FF\u68CB\u3002');
    var toSquare = state.board_1.get_vahm3r_k$(action.to_1);
    if (!toSquare.terrain_1.get_acceptsMove_oktmk3_k$() || !(toSquare.piece_1 == null) || toSquare.looseBall_1) {
      return reject($this, state, '\u76EE\u6807\u683C\u4E0D\u80FD\u6446\u653E\u3002');
    }
    if (!piece.side_1.equals($this.layoutSide_pusfs5_k$(state.board_1)))
      return reject($this, state, '\u8FD8\u6CA1\u8F6E\u5230\u8FD9\u4E00\u65B9\u5E03\u5C40\u3002');
    if (!layoutCellAllowed($this, piece, action.to_1))
      return reject($this, state, '\u8FD9\u4E2A\u68CB\u5B50\u4E0D\u80FD\u6446\u5230\u8BE5\u533A\u57DF\u3002');
    var cells = state.board_1.toMutableCells_gd38d6_k$();
    cells[action.from_1.row_1][action.from_1.col_1] = fromSquare.copy$default_gwj49v_k$(VOID, null);
    cells[action.to_1.row_1][action.to_1.col_1] = toSquare.copy$default_gwj49v_k$(VOID, piece);
    var board = Companion_instance_11.from_9310bl_k$(cells);
    var tmp_0;
    var tmp$ret$1;
    $l$block: {
      // Inline function 'kotlin.sequences.none' call
      var tmp0_iterator = board.positions_s8dgfe_k$().iterator_jk1svi_k$();
      while (tmp0_iterator.hasNext_bitz1p_k$()) {
        var element = tmp0_iterator.next_20eer_k$();
        // Inline function 'com.xiech.chessball.core.ChessballRules.layout.<anonymous>' call
        if (board.get_vahm3r_k$(element).terrain_1.equals(Terrain_STAGING_getInstance()) && !(board.get_vahm3r_k$(element).piece_1 == null)) {
          tmp$ret$1 = false;
          break $l$block;
        }
      }
      tmp$ret$1 = true;
    }
    if (tmp$ret$1) {
      tmp_0 = GamePhase_BALL_PLACEMENT_getInstance();
    } else {
      tmp_0 = GamePhase_LAYOUT_getInstance();
    }
    var nextPhase = tmp_0;
    var tmp_1;
    if (nextPhase.equals(GamePhase_BALL_PLACEMENT_getInstance())) {
      tmp_1 = '\u5E03\u5C40\u5B8C\u6210\uFF1A\u9ED1\u65B9\u653E\u7403\u3002';
    } else {
      tmp_1 = '\u5E03\u5C40\u9636\u6BB5\uFF1A' + $this.sideName_z1xwzw_k$($this.layoutSide_pusfs5_k$(board)) + '\u6446\u4E00\u679A\u68CB\u3002';
    }
    var message = tmp_1;
    return accept($this, state, board, nextPhase, state.turns_1, null, action, piece.side_1, message);
  }
  function placeBall($this, state, action) {
    if (!state.phase_1.equals(GamePhase_BALL_PLACEMENT_getInstance()))
      return reject($this, state, '\u73B0\u5728\u4E0D\u662F\u653E\u7403\u9636\u6BB5\u3002');
    if (!action.at_1.inside_jksphg_k$())
      return reject($this, state, '\u5750\u6807\u8D8A\u754C\u3002');
    var square = state.board_1.get_vahm3r_k$(action.at_1);
    var tmp;
    if (state.currentRules_1) {
      var containsArg = action.at_1.col_1;
      tmp = !(5 <= containsArg ? containsArg <= 8 : false);
    } else {
      tmp = false;
    }
    if (tmp)
      return reject($this, state, '\u9ED1\u65B9\u987B\u5728\u4E2D\u573A\uFF08\u7B2C 5 \u81F3 8 \u5217\uFF09\u653E\u7403\u3002');
    if (!square.terrain_1.get_acceptsMove_oktmk3_k$() || !(square.piece_1 == null) || square.looseBall_1) {
      return reject($this, state, '\u7403\u53EA\u80FD\u653E\u5230\u7A7A\u68CB\u76D8\u683C\u3002');
    }
    var board = state.board_1.update_310op7_k$(action.at_1, square.copy$default_gwj49v_k$(VOID, VOID, true));
    return accept($this, state, board, GamePhase_PLAY_getInstance(), 0, null, action, Side_BLACK_getInstance(), '\u5BF9\u5C40\u5F00\u59CB\uFF1A\u767D\u65B9\u884C\u52A8\u3002');
  }
  function move($this, state, action) {
    if (!state.phase_1.equals(GamePhase_PLAY_getInstance()))
      return reject($this, state, '\u73B0\u5728\u4E0D\u662F\u5BF9\u5C40\u9636\u6BB5\u3002');
    if (!action.from_1.inside_jksphg_k$() || !action.to_1.inside_jksphg_k$())
      return reject($this, state, '\u5750\u6807\u8D8A\u754C\u3002');
    var fromSquare = state.board_1.get_vahm3r_k$(action.from_1);
    var tmp0_elvis_lhs = fromSquare.piece_1;
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return reject($this, state, '\u8D77\u70B9\u6CA1\u6709\u68CB\u5B50\u3002');
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var piece = tmp;
    var side = $this.activeSide_uiw03i_k$(state);
    if (!piece.side_1.equals(side))
      return reject($this, state, '\u73B0\u5728\u8F6E\u5230' + $this.sideName_z1xwzw_k$(side) + '\u3002');
    if (!$this.moveStepRemaining_dtwyp1_k$(piece.side_1, state.turns_1))
      return reject($this, state, '\u73B0\u5728\u662F' + $this.sideName_z1xwzw_k$($this.sideByTurns_f19tf4_k$(state.turns_1)) + '\u7684\u79FB\u52A8\u56DE\u5408\uFF0C\u6301\u7403\u65B9\u53EA\u80FD\u4F20\u7403\u6216\u5C04\u95E8\u3002');
    var toSquare = state.board_1.get_vahm3r_k$(action.to_1);
    if (!toSquare.terrain_1.get_acceptsMove_oktmk3_k$() || !(toSquare.piece_1 == null))
      return reject($this, state, '\u76EE\u6807\u683C\u4E0D\u80FD\u79FB\u52A8\u8FDB\u5165\u3002');
    if (!geometryLegal($this, piece.kind_1, action.from_1, action.to_1, state.turns_1, false)) {
      return reject($this, state, '\u68CB\u5B50\u8D70\u6CD5\u4E0D\u5408\u6CD5\u3002');
    }
    if (isLongPiece(piece.kind_1, $this) && !pathClearForLongPiece($this, state.board_1, action.from_1, action.to_1)) {
      return reject($this, state, '\u957F\u5175\u5668\u8DEF\u5F84\u88AB\u68CB\u5B50\u6321\u4F4F\u3002');
    }
    var cells = state.board_1.toMutableCells_gd38d6_k$();
    var gainedBall = piece.hasBall_1 || toSquare.looseBall_1 || ballOnPath($this, state.board_1, action.from_1, action.to_1);
    clearLooseBallOnPath($this, cells, action.from_1, action.to_1);
    cells[action.from_1.row_1][action.from_1.col_1] = fromSquare.copy$default_gwj49v_k$(VOID, null);
    cells[action.to_1.row_1][action.to_1.col_1] = toSquare.copy$default_gwj49v_k$(VOID, piece.copy$default_95mse4_k$(VOID, VOID, gainedBall), false);
    var nextTurns = state.turns_1 + 1 | 0;
    var board = Companion_instance_11.from_9310bl_k$(cells);
    var tmp_0;
    if ($this.needsBallRelease_j3d7bo_k$(state.copy$default_re1yhg_k$(board, VOID, nextTurns))) {
      tmp_0 = $this.sideName_z1xwzw_k$(piece.side_1) + '\u4E24\u6B65\u5DF2\u7528\u5B8C\uFF0C\u8BF7\u4F20/\u8E22\u7403\u91CA\u653E\u7403\u6743\u3002';
    } else {
      tmp_0 = $this.sideName_z1xwzw_k$($this.activeSide_uiw03i_k$(state.copy$default_re1yhg_k$(board, VOID, nextTurns))) + '\u884C\u52A8\u3002';
    }
    var message = tmp_0;
    return accept($this, state, board, GamePhase_PLAY_getInstance(), nextTurns, null, action, piece.side_1, message);
  }
  function kick($this, state, action) {
    if (!state.phase_1.equals(GamePhase_PLAY_getInstance()))
      return reject($this, state, '\u73B0\u5728\u4E0D\u662F\u5BF9\u5C40\u9636\u6BB5\u3002');
    if (!action.from_1.inside_jksphg_k$() || !action.to_1.inside_jksphg_k$())
      return reject($this, state, '\u5750\u6807\u8D8A\u754C\u3002');
    var fromSquare = state.board_1.get_vahm3r_k$(action.from_1);
    var tmp0_elvis_lhs = fromSquare.piece_1;
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return reject($this, state, '\u8D77\u70B9\u6CA1\u6709\u68CB\u5B50\u3002');
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var piece = tmp;
    if (!piece.hasBall_1)
      return reject($this, state, '\u53EA\u6709\u6301\u7403\u68CB\u5B50\u53EF\u4EE5\u4F20/\u8E22\u3002');
    if (!piece.side_1.equals($this.activeSide_uiw03i_k$(state)))
      return reject($this, state, '\u73B0\u5728\u8F6E\u5230' + $this.sideName_z1xwzw_k$($this.activeSide_uiw03i_k$(state)) + '\u3002');
    if (!geometryLegal($this, piece.kind_1, action.from_1, action.to_1, state.turns_1, true)) {
      return reject($this, state, '\u4F20/\u8E22\u8DEF\u7EBF\u4E0D\u5408\u6CD5\u3002');
    }
    if (isLongPiece(piece.kind_1, $this) && !pathClearForLongPiece($this, state.board_1, action.from_1, action.to_1)) {
      return reject($this, state, '\u4F20/\u8E22\u8DEF\u5F84\u88AB\u68CB\u5B50\u6321\u4F4F\u3002');
    }
    var target = state.board_1.get_vahm3r_k$(action.to_1);
    if (!target.terrain_1.get_isBoardCell_6t6rxx_k$() || target.looseBall_1)
      return reject($this, state, '\u7403\u4E0D\u80FD\u8E22\u5230\u8FD9\u91CC\u3002');
    var ownGoal = piece.side_1.equals(Side_WHITE_getInstance()) ? Terrain_WHITE_GOAL_getInstance() : Terrain_BLACK_GOAL_getInstance();
    var cells = state.board_1.toMutableCells_gd38d6_k$();
    cells[action.from_1.row_1][action.from_1.col_1] = fromSquare.copy$default_gwj49v_k$(VOID, piece.copy$default_95mse4_k$(VOID, VOID, false));
    var winner;
    switch (target.terrain_1.ordinal_1) {
      case 3:
        winner = Side_BLACK_getInstance();
        break;
      case 4:
        winner = Side_WHITE_getInstance();
        break;
      default:
        winner = null;
        break;
    }
    if (winner == null) {
      var tmp_0 = cells[action.to_1.row_1];
      var tmp_1;
      if (!(target.piece_1 == null)) {
        tmp_1 = target.copy$default_gwj49v_k$(VOID, target.piece_1.copy$default_95mse4_k$(VOID, VOID, true));
      } else {
        tmp_1 = target.copy$default_gwj49v_k$(VOID, VOID, true);
      }
      tmp_0[action.to_1.col_1] = tmp_1;
    } else if (state.currentRules_1) {
      cells[action.to_1.row_1][action.to_1.col_1] = target.copy$default_gwj49v_k$(VOID, VOID, true);
    }
    var phase = winner == null ? GamePhase_PLAY_getInstance() : GamePhase_FINISHED_getInstance();
    var board = Companion_instance_11.from_9310bl_k$(cells);
    var tmp2_safe_receiver = winner;
    var tmp_2;
    if (tmp2_safe_receiver == null) {
      tmp_2 = null;
    } else {
      // Inline function 'kotlin.let' call
      // Inline function 'kotlin.contracts.contract' call
      // Inline function 'com.xiech.chessball.core.ChessballRules.kick.<anonymous>' call
      tmp_2 = state.currentRules_1 && target.terrain_1.equals(ownGoal) ? ChessballRules_instance.sideName_z1xwzw_k$(piece.side_1) + '\u4E4C\u9F99\u7403\uFF0C' + ChessballRules_instance.sideName_z1xwzw_k$(tmp2_safe_receiver) + '\u83B7\u80DC\u3002' : ChessballRules_instance.sideName_z1xwzw_k$(tmp2_safe_receiver) + '\u8FDB\u7403\u83B7\u80DC\u3002';
    }
    var tmp3_elvis_lhs = tmp_2;
    var message = tmp3_elvis_lhs == null ? $this.sideName_z1xwzw_k$($this.activeSide_uiw03i_k$(state.copy$default_re1yhg_k$(board))) + '\u884C\u52A8\u3002' : tmp3_elvis_lhs;
    return accept($this, state, board, phase, state.turns_1, winner, action, piece.side_1, message);
  }
  function catch_0($this, state, action) {
    if (!state.phase_1.equals(GamePhase_PLAY_getInstance()))
      return reject($this, state, '\u73B0\u5728\u4E0D\u662F\u5BF9\u5C40\u9636\u6BB5\u3002');
    var defending = state.currentRules_1 && !action.side_1.equals($this.sideByTurns_f19tf4_k$(state.turns_1));
    if (defending && state.defensiveAttempts_1 >= 3) {
      return reject($this, state, '\u672C\u6B21\u9632\u5B88\u56DE\u5408\u7684\u4E09\u6B21\u62A2\u7403\u673A\u4F1A\u5DF2\u7528\u5B8C\u3002');
    }
    var target = $this.kingCatchPositions_g7aysv_k$(state, action.side_1);
    if (target == null) {
      if (!defending)
        return reject($this, state, '\u738B\u516B\u683C\u5185\u6CA1\u6709\u53EF\u62A2\u7684\u7403\u3002');
      var tmp0_defensiveAttempts = state.defensiveAttempts_1 + 1 | 0;
      var tmp1_records = plus_0(state.records_1, new ActionRecord(action, action.side_1, state.turns_1));
      var tmp2_message = $this.sideName_z1xwzw_k$(action.side_1) + '\u738B\u62A2\u7A7A\u3002';
      return new RuleResult(state.copy$default_re1yhg_k$(VOID, VOID, VOID, VOID, tmp1_records, tmp2_message, VOID, tmp0_defensiveAttempts));
    }
    var kingPos = target.component1_7eebsc_k$();
    var source = target.component2_7eebsb_k$();
    var cells = state.board_1.toMutableCells_gd38d6_k$();
    var sourceSquare = state.board_1.get_vahm3r_k$(source);
    var tmp = cells[source.row_1];
    var tmp_0;
    if (!(sourceSquare.piece_1 == null)) {
      tmp_0 = sourceSquare.copy$default_gwj49v_k$(VOID, sourceSquare.piece_1.copy$default_95mse4_k$(VOID, VOID, false));
    } else {
      tmp_0 = sourceSquare.copy$default_gwj49v_k$(VOID, VOID, false);
    }
    tmp[source.col_1] = tmp_0;
    var kingSquare = state.board_1.get_vahm3r_k$(kingPos);
    var tmp_1 = cells[kingPos.row_1];
    var tmp3_safe_receiver = kingSquare.piece_1;
    tmp_1[kingPos.col_1] = kingSquare.copy$default_gwj49v_k$(VOID, tmp3_safe_receiver == null ? null : tmp3_safe_receiver.copy$default_95mse4_k$(VOID, VOID, true));
    var board = Companion_instance_11.from_9310bl_k$(cells);
    return accept($this, state, board, GamePhase_PLAY_getInstance(), state.turns_1, null, action, action.side_1, $this.sideName_z1xwzw_k$(action.side_1) + '\u738B\u62A2\u5230\u7403\u3002');
  }
  function layoutCellAllowed($this, piece, pos) {
    var tmp;
    var tmp_0;
    switch (piece.side_1.ordinal_1) {
      case 0:
        tmp_0 = piece.kind_1.equals(PieceKind_KNIGHT_getInstance()) || piece.kind_1.equals(PieceKind_QUEEN_getInstance()) ? pos.col_1 <= 8 : pos.col_1 <= 4;
        break;
      case 1:
        tmp_0 = piece.kind_1.equals(PieceKind_KNIGHT_getInstance()) || piece.kind_1.equals(PieceKind_QUEEN_getInstance()) ? pos.col_1 >= 5 : pos.col_1 >= 9;
        break;
      default:
        noWhenBranchMatchedException();
        break;
    }
    if (tmp_0) {
      var containsArg = pos.row_1;
      tmp = 0 <= containsArg ? containsArg <= 8 : false;
    } else {
      tmp = false;
    }
    return tmp;
  }
  function geometryLegal($this, kind, from, to, turns, kick) {
    var dr = abs(to.row_1 - from.row_1 | 0);
    var dc = abs(to.col_1 - from.col_1 | 0);
    if (dr === 0 && dc === 0)
      return false;
    var tmp;
    switch (kind.ordinal_1) {
      case 1:
        tmp = dr === 1 && dc === 2 || (dr === 2 && dc === 1);
        break;
      case 3:
        var tmp_0;
        if (!kick) {
          // Inline function 'kotlin.math.max' call
          tmp_0 = Math.max(dr, dc) === 1;
        } else {
          var tmp_1;
          // Inline function 'kotlin.math.max' call
          var containsArg = Math.max(dr, dc);
          if (1 <= containsArg ? containsArg <= 4 : false) {
            tmp_1 = dr === 0 || dc === 0 || dr === dc;
          } else {
            tmp_1 = false;
          }
          tmp_0 = tmp_1;
        }

        tmp = tmp_0;
        break;
      case 0:
        var tmp_2;
        if (dr === 0 || dc === 0) {
          // Inline function 'kotlin.math.max' call
          tmp_2 = Math.max(dr, dc) <= 3;
        } else {
          tmp_2 = false;
        }

        tmp = tmp_2;
        break;
      case 2:
        tmp = (dr === dc && dr <= 3);
        break;
      case 4:
        var rookMode = kick ? (turns % 2 | 0) === 0 : (turns % 2 | 0) === 1;
        var tmp_3;
        // Inline function 'kotlin.math.max' call

        if (Math.max(dr, dc) <= 4) {
          tmp_3 = rookMode ? dr === 0 || dc === 0 : dr === dc;
        } else {
          tmp_3 = false;
        }

        tmp = tmp_3;
        break;
      default:
        noWhenBranchMatchedException();
        break;
    }
    return tmp;
  }
  function isLongPiece(_this__u8e3s4, $this) {
    return _this__u8e3s4.equals(PieceKind_ROOK_getInstance()) || _this__u8e3s4.equals(PieceKind_BISHOP_getInstance()) || _this__u8e3s4.equals(PieceKind_QUEEN_getInstance());
  }
  function pathClearForLongPiece($this, board, from, to) {
    var tmp0_elvis_lhs = lineStep($this, from, to);
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return false;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var step = tmp;
    var row = from.row_1 + step.first_1 | 0;
    var col = from.col_1 + step.second_1 | 0;
    while (!(row === to.row_1) || !(col === to.col_1)) {
      if (!(board.get_vahm3r_k$(new Position(row, col)).piece_1 == null))
        return false;
      row = row + step.first_1 | 0;
      col = col + step.second_1 | 0;
    }
    return true;
  }
  function ballOnPath($this, board, from, to) {
    var tmp0_elvis_lhs = lineStep($this, from, to);
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return false;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var step = tmp;
    var row = from.row_1 + step.first_1 | 0;
    var col = from.col_1 + step.second_1 | 0;
    while (!(row === to.row_1) || !(col === to.col_1)) {
      if (board.get_vahm3r_k$(new Position(row, col)).looseBall_1)
        return true;
      row = row + step.first_1 | 0;
      col = col + step.second_1 | 0;
    }
    return false;
  }
  function clearLooseBallOnPath($this, cells, from, to) {
    var tmp0_elvis_lhs = lineStep($this, from, to);
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return Unit_instance;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var step = tmp;
    var row = from.row_1 + step.first_1 | 0;
    var col = from.col_1 + step.second_1 | 0;
    while (!(row === to.row_1) || !(col === to.col_1)) {
      cells[row][col] = cells[row][col].copy$default_gwj49v_k$(VOID, VOID, false);
      row = row + step.first_1 | 0;
      col = col + step.second_1 | 0;
    }
  }
  function lineStep($this, from, to_0) {
    var dr = to_0.row_1 - from.row_1 | 0;
    var dc = to_0.col_1 - from.col_1 | 0;
    var line = dr === 0 || dc === 0 || abs(dr) === abs(dc);
    if (!line)
      return null;
    return to(get_sign(dr), get_sign(dc));
  }
  function adjacentEight($this, pos) {
    // Inline function 'kotlin.collections.buildList' call
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'kotlin.collections.buildListInternal' call
    // Inline function 'kotlin.apply' call
    var this_0 = ArrayList_init_$Create$();
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'com.xiech.chessball.core.ChessballRules.adjacentEight.<anonymous>' call
    var inductionVariable = pos.row_1 - 1 | 0;
    var last = pos.row_1 + 1 | 0;
    if (inductionVariable <= last)
      do {
        var r = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = pos.col_1 - 1 | 0;
        var last_0 = pos.col_1 + 1 | 0;
        if (inductionVariable_0 <= last_0)
          do {
            var c = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var next = new Position(r, c);
            if (!next.equals(pos) && next.inside_jksphg_k$() && (0 <= r ? r <= 8 : false) && (1 <= c ? c <= 12 : false)) {
              this_0.add_utx5q5_k$(next);
            }
          }
           while (!(c === last_0));
      }
       while (!(r === last));
    return this_0.build_nmwvly_k$();
  }
  function accept($this, old, board, phase, turns, winner, action, side, message) {
    var next = old.copy$default_re1yhg_k$(board, phase, turns, winner, plus_0(old.records_1, new ActionRecord(action, side, old.turns_1)), message, VOID, VOID, VOID, '');
    if (!old.currentRules_1 || !phase.equals(GamePhase_PLAY_getInstance()))
      return new RuleResult(next);
    var turn = turns / 2 | 0;
    var tmp;
    if (!(turn === (old.turns_1 / 2 | 0))) {
      tmp = 0;
    } else {
      var tmp_0;
      if (action instanceof Catch) {
        tmp_0 = !action.side_1.equals($this.sideByTurns_f19tf4_k$(turns));
      } else {
        tmp_0 = false;
      }
      if (tmp_0) {
        tmp = old.defensiveAttempts_1 + 1 | 0;
      } else {
        tmp = old.defensiveAttempts_1;
      }
    }
    var attempts = tmp;
    // Inline function 'kotlin.text.buildString' call
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'kotlin.apply' call
    var this_0 = StringBuilder_init_$Create$_0();
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'com.xiech.chessball.core.ChessballRules.accept.<anonymous>' call
    this_0.append_uppzia_k$(turns % 4 | 0);
    var inductionVariable = 0;
    if (inductionVariable <= 8)
      do {
        var r = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var inductionVariable_0 = 1;
        if (inductionVariable_0 <= 12)
          do {
            var c = inductionVariable_0;
            inductionVariable_0 = inductionVariable_0 + 1 | 0;
            var cell = board.get_vahm3r_k$(new Position(r, c));
            var p = cell.piece_1;
            var value = p == null ? cell.looseBall_1 ? 1 : 0 : ((2 + p.kind_1.ordinal_1 | 0) + imul(5, p.side_1.ordinal_1) | 0) + (p.hasBall_1 ? 10 : 0) | 0;
            // Inline function 'kotlin.code' call
            var this_1 = _Char___init__impl__6a9atx(65);
            var tmp$ret$0 = Char__toInt_impl_vasixd(this_1);
            this_0.append_58al37_k$(numberToChar(tmp$ret$0 + value | 0));
          }
           while (inductionVariable_0 <= 12);
      }
       while (inductionVariable <= 8);
    var key = this_0.toString();
    var tmp_1;
    var tmp_2;
    if (action instanceof Kick) {
      tmp_2 = true;
    } else {
      tmp_2 = action instanceof Catch;
    }
    if (tmp_2) {
      tmp_1 = side;
    } else {
      tmp_1 = null;
    }
    var handler = tmp_1;
    var visit = new PositionVisit(key, turn, handler, old.positions_1);
    var past = old.positions_1;
    var sameChain = !(handler == null);
    var inChain = 1;
    var distinctTurns = 1;
    var lastTurn = turn;
    while (!(past == null)) {
      if (past.key_1 === key) {
        if (sameChain && past.turn_1 === turn) {
          inChain = inChain + 1 | 0;
        }
        if (!(past.turn_1 === lastTurn)) {
          distinctTurns = distinctTurns + 1 | 0;
          lastTurn = past.turn_1;
        }
      }
      sameChain = (sameChain && equals(past.ballActionBy_1, handler) && past.turn_1 === turn);
      past = past.previous_1;
    }
    var tracked = next.copy$default_re1yhg_k$(VOID, VOID, VOID, VOID, VOID, VOID, VOID, attempts, visit);
    return new RuleResult(inChain >= 3 && !(handler == null) ? tracked.copy$default_re1yhg_k$(VOID, GamePhase_FINISHED_getInstance(), VOID, handler.get_opponent_ywvw0q_k$(), VOID, $this.sideName_z1xwzw_k$(handler) + '\u540C\u56DE\u5408\u8FDE\u7EED\u4F20\u7403\u4E09\u6B21\u91CD\u590D\uFF0C' + $this.sideName_z1xwzw_k$(handler.get_opponent_ywvw0q_k$()) + '\u80DC\u3002') : distinctTurns >= 3 ? tracked.copy$default_re1yhg_k$(VOID, GamePhase_FINISHED_getInstance(), VOID, VOID, VOID, '\u4E0D\u540C\u56DE\u5408\u4E09\u6B21\u91CD\u590D\u5C40\u9762\uFF0C\u548C\u68CB\u3002') : inChain === 2 && !(handler == null) ? tracked.copy$default_re1yhg_k$(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, '\u8B66\u544A\uFF1A\u672C\u56DE\u5408\u4F20\u7403\u7B2C\u4E8C\u6B21\u51FA\u73B0\u76F8\u540C\u5C40\u9762\uFF0C\u518D\u6B21\u91CD\u590D\u5C06\u5224' + $this.sideName_z1xwzw_k$(handler) + '\u8D1F\u3002') : distinctTurns === 2 ? tracked.copy$default_re1yhg_k$(VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, VOID, '\u76F8\u540C\u5C40\u9762\u5DF2\u51FA\u73B0\u5728\u4E24\u4E2A\u4E0D\u540C\u56DE\u5408\uFF0C\u7B2C\u4E09\u4E2A\u56DE\u5408\u518D\u6B21\u51FA\u73B0\u5C06\u5224\u548C\u3002') : tracked);
  }
  function reject($this, state, message) {
    return new RuleResult(state.copy$default_re1yhg_k$(VOID, VOID, VOID, VOID, VOID, message), message);
  }
  function ChessballRules$findBallHolder$lambda($board) {
    return function (pos) {
      var tmp0_safe_receiver = $board.get_vahm3r_k$(pos).piece_1;
      var tmp;
      if (tmp0_safe_receiver == null) {
        tmp = null;
      } else {
        // Inline function 'kotlin.takeIf' call
        // Inline function 'kotlin.contracts.contract' call
        var tmp_0;
        // Inline function 'com.xiech.chessball.core.ChessballRules.findBallHolder.<anonymous>.<anonymous>' call
        if (tmp0_safe_receiver.hasBall_1) {
          tmp_0 = tmp0_safe_receiver;
        } else {
          tmp_0 = null;
        }
        tmp = tmp_0;
      }
      var tmp1_safe_receiver = tmp;
      var tmp_1;
      if (tmp1_safe_receiver == null) {
        tmp_1 = null;
      } else {
        // Inline function 'kotlin.let' call
        // Inline function 'kotlin.contracts.contract' call
        // Inline function 'com.xiech.chessball.core.ChessballRules.findBallHolder.<anonymous>.<anonymous>' call
        tmp_1 = to(pos, tmp1_safe_receiver);
      }
      return tmp_1;
    };
  }
  function ChessballRules() {
    this.DEFENSIVE_ATTEMPTS_1 = 3;
  }
  protoOf(ChessballRules).sideByTurns_f19tf4_k$ = function (turns) {
    return (turns % 4 | 0) === 0 || (turns % 4 | 0) === 1 ? Side_WHITE_getInstance() : Side_BLACK_getInstance();
  };
  protoOf(ChessballRules).activeSide_uiw03i_k$ = function (state) {
    var tmp0_safe_receiver = this.findBallHolder_kl4boi_k$(state.board_1);
    var tmp1_safe_receiver = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.second_1;
    var tmp2_elvis_lhs = tmp1_safe_receiver == null ? null : tmp1_safe_receiver.side_1;
    return tmp2_elvis_lhs == null ? this.sideByTurns_f19tf4_k$(state.turns_1) : tmp2_elvis_lhs;
  };
  protoOf(ChessballRules).moveStepRemaining_dtwyp1_k$ = function (side, turns) {
    return this.sideByTurns_f19tf4_k$(turns).equals(side);
  };
  protoOf(ChessballRules).needsBallRelease_j3d7bo_k$ = function (state) {
    var tmp0_safe_receiver = this.findBallHolder_kl4boi_k$(state.board_1);
    var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.second_1;
    var tmp;
    if (tmp1_elvis_lhs == null) {
      return false;
    } else {
      tmp = tmp1_elvis_lhs;
    }
    var holder = tmp;
    return state.phase_1.equals(GamePhase_PLAY_getInstance()) && !this.moveStepRemaining_dtwyp1_k$(holder.side_1, state.turns_1);
  };
  protoOf(ChessballRules).apply_drv72p_k$ = function (state, action) {
    var tmp;
    if (action instanceof Layout) {
      tmp = layout(this, state, action);
    } else {
      if (action instanceof PlaceBall) {
        tmp = placeBall(this, state, action);
      } else {
        if (action instanceof Move) {
          tmp = move(this, state, action);
        } else {
          if (action instanceof Kick) {
            tmp = kick(this, state, action);
          } else {
            if (action instanceof Catch) {
              tmp = catch_0(this, state, action);
            } else {
              noWhenBranchMatchedException();
            }
          }
        }
      }
    }
    return tmp;
  };
  protoOf(ChessballRules).legalActionsForSide_8ug0u1_k$ = function (state, side) {
    // Inline function 'kotlin.collections.mutableListOf' call
    var actions = ArrayList_init_$Create$();
    if (state.phase_1.equals(GamePhase_FINISHED_getInstance()))
      return actions;
    if (state.phase_1.equals(GamePhase_PLAY_getInstance())) {
      if (!(this.kingCatchPositions_g7aysv_k$(state, side) == null)) {
        // Inline function 'kotlin.collections.plusAssign' call
        var element = new Catch(side);
        actions.add_utx5q5_k$(element);
      }
      var _iterator__ex2g4s = state.board_1.positions_s8dgfe_k$().iterator_jk1svi_k$();
      $l$loop_0: while (_iterator__ex2g4s.hasNext_bitz1p_k$()) {
        var from = _iterator__ex2g4s.next_20eer_k$();
        var tmp0_elvis_lhs = state.board_1.get_vahm3r_k$(from).piece_1;
        var tmp;
        if (tmp0_elvis_lhs == null) {
          continue $l$loop_0;
        } else {
          tmp = tmp0_elvis_lhs;
        }
        var piece = tmp;
        if (!piece.side_1.equals(side))
          continue $l$loop_0;
        var _iterator__ex2g4s_0 = state.board_1.positions_s8dgfe_k$().iterator_jk1svi_k$();
        while (_iterator__ex2g4s_0.hasNext_bitz1p_k$()) {
          var to = _iterator__ex2g4s_0.next_20eer_k$();
          // Inline function 'kotlin.collections.plusAssign' call
          var element_0 = new Move(from, to);
          actions.add_utx5q5_k$(element_0);
          if (piece.hasBall_1) {
            // Inline function 'kotlin.collections.plusAssign' call
            var element_1 = new Kick(from, to);
            actions.add_utx5q5_k$(element_1);
          }
        }
      }
    }
    // Inline function 'kotlin.collections.filter' call
    // Inline function 'kotlin.collections.filterTo' call
    var destination = ArrayList_init_$Create$();
    var tmp0_iterator = actions.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var element_2 = tmp0_iterator.next_20eer_k$();
      // Inline function 'com.xiech.chessball.core.ChessballRules.legalActionsForSide.<anonymous>' call
      if (ChessballRules_instance.apply_drv72p_k$(state, element_2).get_accepted_3q6ttc_k$()) {
        destination.add_utx5q5_k$(element_2);
      }
    }
    return destination;
  };
  protoOf(ChessballRules).findBallHolder_kl4boi_k$ = function (board) {
    var tmp = board.positions_s8dgfe_k$();
    return firstOrNull(mapNotNull(tmp, ChessballRules$findBallHolder$lambda(board)));
  };
  protoOf(ChessballRules).kingCatchPositions_g7aysv_k$ = function (state, side) {
    if (!state.phase_1.equals(GamePhase_PLAY_getInstance()))
      return null;
    if (state.currentRules_1 && !side.equals(this.sideByTurns_f19tf4_k$(state.turns_1)) && state.defensiveAttempts_1 >= 3)
      return null;
    var tmp$ret$1;
    $l$block: {
      // Inline function 'kotlin.sequences.firstOrNull' call
      var tmp0_iterator = state.board_1.positions_s8dgfe_k$().iterator_jk1svi_k$();
      while (tmp0_iterator.hasNext_bitz1p_k$()) {
        var element = tmp0_iterator.next_20eer_k$();
        // Inline function 'com.xiech.chessball.core.ChessballRules.kingCatchPositions.<anonymous>' call
        if (equals(state.board_1.get_vahm3r_k$(element).piece_1, new Piece(side, PieceKind_KING_getInstance()))) {
          tmp$ret$1 = element;
          break $l$block;
        }
      }
      tmp$ret$1 = null;
    }
    var tmp0_elvis_lhs = tmp$ret$1;
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return null;
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var king = tmp;
    var tmp$ret$3;
    $l$block_0: {
      // Inline function 'kotlin.collections.firstOrNull' call
      var tmp0_iterator_0 = adjacentEight(this, king).iterator_jk1svi_k$();
      while (tmp0_iterator_0.hasNext_bitz1p_k$()) {
        var element_0 = tmp0_iterator_0.next_20eer_k$();
        // Inline function 'com.xiech.chessball.core.ChessballRules.kingCatchPositions.<anonymous>' call
        var square = state.board_1.get_vahm3r_k$(element_0);
        var tmp_0;
        if (square.looseBall_1) {
          tmp_0 = true;
        } else {
          var tmp0_safe_receiver = square.piece_1;
          tmp_0 = (tmp0_safe_receiver == null ? null : tmp0_safe_receiver.hasBall_1) === true;
        }
        if (tmp_0) {
          tmp$ret$3 = element_0;
          break $l$block_0;
        }
      }
      tmp$ret$3 = null;
    }
    var tmp1_elvis_lhs = tmp$ret$3;
    var tmp_1;
    if (tmp1_elvis_lhs == null) {
      return null;
    } else {
      tmp_1 = tmp1_elvis_lhs;
    }
    var source = tmp_1;
    return to(king, source);
  };
  protoOf(ChessballRules).layoutSide_pusfs5_k$ = function (board) {
    // Inline function 'kotlin.sequences.count' call
    var count = 0;
    var tmp0_iterator = board.positions_s8dgfe_k$().iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var element = tmp0_iterator.next_20eer_k$();
      // Inline function 'com.xiech.chessball.core.ChessballRules.layoutSide.<anonymous>' call
      if (board.get_vahm3r_k$(element).terrain_1.equals(Terrain_STAGING_getInstance()) && !(board.get_vahm3r_k$(element).piece_1 == null)) {
        count = count + 1 | 0;
        checkCountOverflow(count);
      }
    }
    var remaining = count;
    var placed = 16 - remaining | 0;
    return (placed % 4 | 0) === 0 || (placed % 4 | 0) === 1 ? Side_WHITE_getInstance() : Side_BLACK_getInstance();
  };
  protoOf(ChessballRules).sideName_z1xwzw_k$ = function (side) {
    return side.equals(Side_WHITE_getInstance()) ? '\u767D\u65B9' : '\u9ED1\u65B9';
  };
  var ChessballRules_instance;
  function ChessballRules_getInstance() {
    return ChessballRules_instance;
  }
  var Side_WHITE_instance;
  var Side_BLACK_instance;
  function values() {
    return [Side_WHITE_getInstance(), Side_BLACK_getInstance()];
  }
  function valueOf(value) {
    switch (value) {
      case 'WHITE':
        return Side_WHITE_getInstance();
      case 'BLACK':
        return Side_BLACK_getInstance();
      default:
        Side_initEntries();
        THROW_IAE('No enum constant value.');
        break;
    }
  }
  function get_entries() {
    if ($ENTRIES == null)
      $ENTRIES = enumEntries(values());
    return $ENTRIES;
  }
  var Side_entriesInitialized;
  function Side_initEntries() {
    if (Side_entriesInitialized)
      return Unit_instance;
    Side_entriesInitialized = true;
    Side_WHITE_instance = new Side('WHITE', 0);
    Side_BLACK_instance = new Side('BLACK', 1);
  }
  var $ENTRIES;
  function Side(name, ordinal) {
    Enum.call(this, name, ordinal);
  }
  protoOf(Side).get_opponent_ywvw0q_k$ = function () {
    return this.equals(Side_WHITE_getInstance()) ? Side_BLACK_getInstance() : Side_WHITE_getInstance();
  };
  var PieceKind_ROOK_instance;
  var PieceKind_KNIGHT_instance;
  var PieceKind_BISHOP_instance;
  var PieceKind_KING_instance;
  var PieceKind_QUEEN_instance;
  var PieceKind_entriesInitialized;
  function PieceKind_initEntries() {
    if (PieceKind_entriesInitialized)
      return Unit_instance;
    PieceKind_entriesInitialized = true;
    PieceKind_ROOK_instance = new PieceKind('ROOK', 0);
    PieceKind_KNIGHT_instance = new PieceKind('KNIGHT', 1);
    PieceKind_BISHOP_instance = new PieceKind('BISHOP', 2);
    PieceKind_KING_instance = new PieceKind('KING', 3);
    PieceKind_QUEEN_instance = new PieceKind('QUEEN', 4);
  }
  function PieceKind(name, ordinal) {
    Enum.call(this, name, ordinal);
  }
  function Piece(side, kind, hasBall) {
    hasBall = hasBall === VOID ? false : hasBall;
    this.side_1 = side;
    this.kind_1 = kind;
    this.hasBall_1 = hasBall;
  }
  protoOf(Piece).copy_qzalnl_k$ = function (side, kind, hasBall) {
    return new Piece(side, kind, hasBall);
  };
  protoOf(Piece).copy$default_95mse4_k$ = function (side, kind, hasBall, $super) {
    side = side === VOID ? this.side_1 : side;
    kind = kind === VOID ? this.kind_1 : kind;
    hasBall = hasBall === VOID ? this.hasBall_1 : hasBall;
    return $super === VOID ? this.copy_qzalnl_k$(side, kind, hasBall) : $super.copy_qzalnl_k$.call(this, side, kind, hasBall);
  };
  protoOf(Piece).toString = function () {
    return 'Piece(side=' + this.side_1.toString() + ', kind=' + this.kind_1.toString() + ', hasBall=' + this.hasBall_1 + ')';
  };
  protoOf(Piece).hashCode = function () {
    var result = this.side_1.hashCode();
    result = imul(result, 31) + this.kind_1.hashCode() | 0;
    result = imul(result, 31) + getBooleanHashCode(this.hasBall_1) | 0;
    return result;
  };
  protoOf(Piece).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof Piece))
      return false;
    var tmp0_other_with_cast = other instanceof Piece ? other : THROW_CCE();
    if (!this.side_1.equals(tmp0_other_with_cast.side_1))
      return false;
    if (!this.kind_1.equals(tmp0_other_with_cast.kind_1))
      return false;
    if (!(this.hasBall_1 === tmp0_other_with_cast.hasBall_1))
      return false;
    return true;
  };
  var Terrain_OFF_BOARD_instance;
  var Terrain_LIGHT_instance;
  var Terrain_DARK_instance;
  var Terrain_WHITE_GOAL_instance;
  var Terrain_BLACK_GOAL_instance;
  var Terrain_STAGING_instance;
  var Terrain_entriesInitialized;
  function Terrain_initEntries() {
    if (Terrain_entriesInitialized)
      return Unit_instance;
    Terrain_entriesInitialized = true;
    Terrain_OFF_BOARD_instance = new Terrain('OFF_BOARD', 0);
    Terrain_LIGHT_instance = new Terrain('LIGHT', 1);
    Terrain_DARK_instance = new Terrain('DARK', 2);
    Terrain_WHITE_GOAL_instance = new Terrain('WHITE_GOAL', 3);
    Terrain_BLACK_GOAL_instance = new Terrain('BLACK_GOAL', 4);
    Terrain_STAGING_instance = new Terrain('STAGING', 5);
  }
  function Terrain(name, ordinal) {
    Enum.call(this, name, ordinal);
  }
  protoOf(Terrain).get_isBoardCell_6t6rxx_k$ = function () {
    return this.equals(Terrain_LIGHT_getInstance()) || this.equals(Terrain_DARK_getInstance()) || this.equals(Terrain_WHITE_GOAL_getInstance()) || this.equals(Terrain_BLACK_GOAL_getInstance());
  };
  protoOf(Terrain).get_acceptsMove_oktmk3_k$ = function () {
    return this.equals(Terrain_LIGHT_getInstance()) || this.equals(Terrain_DARK_getInstance());
  };
  function Square(terrain, piece, looseBall) {
    piece = piece === VOID ? null : piece;
    looseBall = looseBall === VOID ? false : looseBall;
    this.terrain_1 = terrain;
    this.piece_1 = piece;
    this.looseBall_1 = looseBall;
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.contracts.contract' call
    if (!!(!(this.piece_1 == null) && this.looseBall_1)) {
      // Inline function 'com.xiech.chessball.core.Square.<anonymous>' call
      var message = 'A square cannot contain a piece and a loose ball.';
      throw IllegalArgumentException_init_$Create$_0(toString_1(message));
    }
  }
  protoOf(Square).copy_k09syx_k$ = function (terrain, piece, looseBall) {
    return new Square(terrain, piece, looseBall);
  };
  protoOf(Square).copy$default_gwj49v_k$ = function (terrain, piece, looseBall, $super) {
    terrain = terrain === VOID ? this.terrain_1 : terrain;
    piece = piece === VOID ? this.piece_1 : piece;
    looseBall = looseBall === VOID ? this.looseBall_1 : looseBall;
    return $super === VOID ? this.copy_k09syx_k$(terrain, piece, looseBall) : $super.copy_k09syx_k$.call(this, terrain, piece, looseBall);
  };
  protoOf(Square).toString = function () {
    return 'Square(terrain=' + this.terrain_1.toString() + ', piece=' + toString_0(this.piece_1) + ', looseBall=' + this.looseBall_1 + ')';
  };
  protoOf(Square).hashCode = function () {
    var result = this.terrain_1.hashCode();
    result = imul(result, 31) + (this.piece_1 == null ? 0 : this.piece_1.hashCode()) | 0;
    result = imul(result, 31) + getBooleanHashCode(this.looseBall_1) | 0;
    return result;
  };
  protoOf(Square).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof Square))
      return false;
    var tmp0_other_with_cast = other instanceof Square ? other : THROW_CCE();
    if (!this.terrain_1.equals(tmp0_other_with_cast.terrain_1))
      return false;
    if (!equals(this.piece_1, tmp0_other_with_cast.piece_1))
      return false;
    if (!(this.looseBall_1 === tmp0_other_with_cast.looseBall_1))
      return false;
    return true;
  };
  function Position(row, col) {
    this.row_1 = row;
    this.col_1 = col;
  }
  protoOf(Position).inside_jksphg_k$ = function () {
    var tmp;
    var containsArg = this.row_1;
    if (0 <= containsArg ? containsArg < 11 : false) {
      var containsArg_0 = this.col_1;
      tmp = 0 <= containsArg_0 ? containsArg_0 < 14 : false;
    } else {
      tmp = false;
    }
    return tmp;
  };
  protoOf(Position).toString = function () {
    return 'Position(row=' + this.row_1 + ', col=' + this.col_1 + ')';
  };
  protoOf(Position).hashCode = function () {
    var result = this.row_1;
    result = imul(result, 31) + this.col_1 | 0;
    return result;
  };
  protoOf(Position).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof Position))
      return false;
    var tmp0_other_with_cast = other instanceof Position ? other : THROW_CCE();
    if (!(this.row_1 === tmp0_other_with_cast.row_1))
      return false;
    if (!(this.col_1 === tmp0_other_with_cast.col_1))
      return false;
    return true;
  };
  function Companion_11() {
  }
  protoOf(Companion_11).from_9310bl_k$ = function (cells) {
    // Inline function 'kotlin.collections.map' call
    // Inline function 'kotlin.collections.mapTo' call
    var destination = ArrayList_init_$Create$_0(cells.length);
    var inductionVariable = 0;
    var last = cells.length;
    while (inductionVariable < last) {
      var item = cells[inductionVariable];
      inductionVariable = inductionVariable + 1 | 0;
      // Inline function 'com.xiech.chessball.core.Companion.from.<anonymous>' call
      var tmp$ret$0 = toList(item);
      destination.add_utx5q5_k$(tmp$ret$0);
    }
    return new Board(destination);
  };
  protoOf(Companion_11).initial_w7zqdg_k$ = function () {
    var tmp = 0;
    // Inline function 'kotlin.arrayOfNulls' call
    var tmp_0 = fillArrayVal(Array(11), null);
    while (tmp < 11) {
      var tmp_1 = tmp;
      var tmp_2 = 0;
      // Inline function 'kotlin.arrayOfNulls' call
      var tmp_3 = fillArrayVal(Array(14), null);
      while (tmp_2 < 14) {
        var tmp_4 = tmp_2;
        tmp_3[tmp_4] = new Square(Companion_instance_11.initialTerrain_rnn8nl_k$(tmp_1, tmp_4));
        tmp_2 = tmp_2 + 1 | 0;
      }
      tmp_0[tmp_1] = tmp_3;
      tmp = tmp + 1 | 0;
    }
    var cells = tmp_0;
    var inductionVariable = 3;
    if (inductionVariable <= 10)
      do {
        var c = inductionVariable;
        inductionVariable = inductionVariable + 1 | 0;
        var whiteKind;
        switch (c) {
          case 3:
          case 4:
            whiteKind = PieceKind_ROOK_getInstance();
            break;
          case 5:
          case 6:
            whiteKind = PieceKind_KNIGHT_getInstance();
            break;
          case 7:
          case 8:
            whiteKind = PieceKind_BISHOP_getInstance();
            break;
          case 9:
            whiteKind = PieceKind_KING_getInstance();
            break;
          default:
            whiteKind = PieceKind_QUEEN_getInstance();
            break;
        }
        var blackKind;
        switch (c) {
          case 3:
          case 4:
            blackKind = PieceKind_ROOK_getInstance();
            break;
          case 5:
          case 6:
            blackKind = PieceKind_KNIGHT_getInstance();
            break;
          case 7:
          case 8:
            blackKind = PieceKind_BISHOP_getInstance();
            break;
          case 9:
            blackKind = PieceKind_KING_getInstance();
            break;
          default:
            blackKind = PieceKind_QUEEN_getInstance();
            break;
        }
        cells[9][c] = cells[9][c].copy$default_gwj49v_k$(VOID, new Piece(Side_WHITE_getInstance(), whiteKind));
        cells[10][c] = cells[10][c].copy$default_gwj49v_k$(VOID, new Piece(Side_BLACK_getInstance(), blackKind));
      }
       while (inductionVariable <= 10);
    return this.from_9310bl_k$(cells);
  };
  protoOf(Companion_11).initialTerrain_rnn8nl_k$ = function (row, col) {
    return (9 <= row ? row <= 10 : false) ? Terrain_STAGING_getInstance() : (3 <= row ? row <= 5 : false) && col === 0 ? Terrain_WHITE_GOAL_getInstance() : (3 <= row ? row <= 5 : false) && col === 13 ? Terrain_BLACK_GOAL_getInstance() : !(0 <= row ? row <= 8 : false) ? Terrain_OFF_BOARD_getInstance() : col === 0 || col === 13 ? Terrain_OFF_BOARD_getInstance() : ((row + col | 0) % 2 | 0) === 1 ? Terrain_LIGHT_getInstance() : Terrain_DARK_getInstance();
  };
  var Companion_instance_11;
  function Companion_getInstance_11() {
    return Companion_instance_11;
  }
  function Board$positions$slambda(resultContinuation) {
    CoroutineImpl.call(this, resultContinuation);
  }
  protoOf(Board$positions$slambda).invoke_vg1gkm_k$ = function ($this$sequence, $completion) {
    var tmp = this.create_r4j3je_k$($this$sequence, $completion);
    tmp.result_1 = Unit_instance;
    tmp.exception_1 = null;
    return tmp.doResume_5yljmg_k$();
  };
  protoOf(Board$positions$slambda).invoke_qns8j1_k$ = function (p1, $completion) {
    return this.invoke_vg1gkm_k$(p1 instanceof SequenceScope ? p1 : THROW_CCE(), $completion);
  };
  protoOf(Board$positions$slambda).doResume_5yljmg_k$ = function () {
    var suspendResult = this.result_1;
    $sm: do
      try {
        var tmp = this.state_1;
        switch (tmp) {
          case 0:
            this.exceptionState_1 = 6;
            this._iterator_0_yqohr0__1 = until(0, 11).iterator_jk1svi_k$();
            this.state_1 = 1;
            continue $sm;
          case 1:
            if (!this._iterator_0_yqohr0__1.hasNext_bitz1p_k$()) {
              this.state_1 = 5;
              continue $sm;
            }

            this.r1__1 = this._iterator_0_yqohr0__1.next_20eer_k$();
            this._iterator_2_yqohr2__1 = until(0, 14).iterator_jk1svi_k$();
            this.state_1 = 2;
            continue $sm;
          case 2:
            if (!this._iterator_2_yqohr2__1.hasNext_bitz1p_k$()) {
              this.state_1 = 4;
              continue $sm;
            }

            this.c3__1 = this._iterator_2_yqohr2__1.next_20eer_k$();
            this.state_1 = 3;
            suspendResult = this.$this$sequence_1.yield_3xhcex_k$(new Position(this.r1__1, this.c3__1), this);
            if (suspendResult === get_COROUTINE_SUSPENDED()) {
              return suspendResult;
            }

            continue $sm;
          case 3:
            this.state_1 = 2;
            continue $sm;
          case 4:
            this.state_1 = 1;
            continue $sm;
          case 5:
            return Unit_instance;
          case 6:
            throw this.exception_1;
        }
      } catch ($p) {
        var e = $p;
        if (this.exceptionState_1 === 6) {
          throw e;
        } else {
          this.state_1 = this.exceptionState_1;
          this.exception_1 = e;
        }
      }
     while (true);
  };
  protoOf(Board$positions$slambda).create_r4j3je_k$ = function ($this$sequence, completion) {
    var i = new Board$positions$slambda(completion);
    i.$this$sequence_1 = $this$sequence;
    return i;
  };
  function Board$positions$slambda_0(resultContinuation) {
    var i = new Board$positions$slambda(resultContinuation);
    var l = function ($this$sequence, $completion) {
      return i.invoke_vg1gkm_k$($this$sequence, $completion);
    };
    l.$arity = 1;
    return l;
  }
  function Board(cells) {
    this.cells_1 = cells;
  }
  protoOf(Board).get_vahm3r_k$ = function (pos) {
    return this.cells_1.get_c1px32_k$(pos.row_1).get_c1px32_k$(pos.col_1);
  };
  protoOf(Board).update_310op7_k$ = function (pos, square) {
    // Inline function 'kotlin.collections.mapIndexed' call
    var this_0 = this.cells_1;
    // Inline function 'kotlin.collections.mapIndexedTo' call
    var destination = ArrayList_init_$Create$_0(collectionSizeOrDefault(this_0, 10));
    var index = 0;
    var tmp0_iterator = this_0.iterator_jk1svi_k$();
    while (tmp0_iterator.hasNext_bitz1p_k$()) {
      var item = tmp0_iterator.next_20eer_k$();
      // Inline function 'com.xiech.chessball.core.Board.update.<anonymous>' call
      var tmp1 = index;
      index = tmp1 + 1 | 0;
      var tmp;
      if (!(checkIndexOverflow(tmp1) === pos.row_1)) {
        tmp = item;
      } else {
        // Inline function 'kotlin.collections.mapIndexed' call
        // Inline function 'kotlin.collections.mapIndexedTo' call
        var destination_0 = ArrayList_init_$Create$_0(collectionSizeOrDefault(item, 10));
        var index_0 = 0;
        var tmp0_iterator_0 = item.iterator_jk1svi_k$();
        while (tmp0_iterator_0.hasNext_bitz1p_k$()) {
          var item_0 = tmp0_iterator_0.next_20eer_k$();
          // Inline function 'com.xiech.chessball.core.Board.update.<anonymous>.<anonymous>' call
          var tmp1_0 = index_0;
          index_0 = tmp1_0 + 1 | 0;
          var tmp$ret$0 = checkIndexOverflow(tmp1_0) === pos.col_1 ? square : item_0;
          destination_0.add_utx5q5_k$(tmp$ret$0);
        }
        tmp = destination_0;
      }
      var tmp$ret$3 = tmp;
      destination.add_utx5q5_k$(tmp$ret$3);
    }
    return new Board(destination);
  };
  protoOf(Board).positions_s8dgfe_k$ = function () {
    return sequence(Board$positions$slambda_0(null));
  };
  protoOf(Board).toMutableCells_gd38d6_k$ = function () {
    var tmp = 0;
    // Inline function 'kotlin.arrayOfNulls' call
    var tmp_0 = fillArrayVal(Array(11), null);
    while (tmp < 11) {
      var tmp_1 = tmp;
      var tmp_2 = 0;
      // Inline function 'kotlin.arrayOfNulls' call
      var tmp_3 = fillArrayVal(Array(14), null);
      while (tmp_2 < 14) {
        var tmp_4 = tmp_2;
        tmp_3[tmp_4] = this.cells_1.get_c1px32_k$(tmp_1).get_c1px32_k$(tmp_4);
        tmp_2 = tmp_2 + 1 | 0;
      }
      tmp_0[tmp_1] = tmp_3;
      tmp = tmp + 1 | 0;
    }
    return tmp_0;
  };
  var GamePhase_LAYOUT_instance;
  var GamePhase_BALL_PLACEMENT_instance;
  var GamePhase_PLAY_instance;
  var GamePhase_FINISHED_instance;
  var GamePhase_entriesInitialized;
  function GamePhase_initEntries() {
    if (GamePhase_entriesInitialized)
      return Unit_instance;
    GamePhase_entriesInitialized = true;
    GamePhase_LAYOUT_instance = new GamePhase('LAYOUT', 0);
    GamePhase_BALL_PLACEMENT_instance = new GamePhase('BALL_PLACEMENT', 1);
    GamePhase_PLAY_instance = new GamePhase('PLAY', 2);
    GamePhase_FINISHED_instance = new GamePhase('FINISHED', 3);
  }
  function GamePhase(name, ordinal) {
    Enum.call(this, name, ordinal);
  }
  function Layout(from, to) {
    this.from_1 = from;
    this.to_1 = to;
  }
  protoOf(Layout).toString = function () {
    return 'Layout(from=' + this.from_1.toString() + ', to=' + this.to_1.toString() + ')';
  };
  protoOf(Layout).hashCode = function () {
    var result = this.from_1.hashCode();
    result = imul(result, 31) + this.to_1.hashCode() | 0;
    return result;
  };
  protoOf(Layout).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof Layout))
      return false;
    var tmp0_other_with_cast = other instanceof Layout ? other : THROW_CCE();
    if (!this.from_1.equals(tmp0_other_with_cast.from_1))
      return false;
    if (!this.to_1.equals(tmp0_other_with_cast.to_1))
      return false;
    return true;
  };
  function PlaceBall(at) {
    this.at_1 = at;
  }
  protoOf(PlaceBall).toString = function () {
    return 'PlaceBall(at=' + this.at_1.toString() + ')';
  };
  protoOf(PlaceBall).hashCode = function () {
    return this.at_1.hashCode();
  };
  protoOf(PlaceBall).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof PlaceBall))
      return false;
    var tmp0_other_with_cast = other instanceof PlaceBall ? other : THROW_CCE();
    if (!this.at_1.equals(tmp0_other_with_cast.at_1))
      return false;
    return true;
  };
  function Move(from, to) {
    this.from_1 = from;
    this.to_1 = to;
  }
  protoOf(Move).toString = function () {
    return 'Move(from=' + this.from_1.toString() + ', to=' + this.to_1.toString() + ')';
  };
  protoOf(Move).hashCode = function () {
    var result = this.from_1.hashCode();
    result = imul(result, 31) + this.to_1.hashCode() | 0;
    return result;
  };
  protoOf(Move).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof Move))
      return false;
    var tmp0_other_with_cast = other instanceof Move ? other : THROW_CCE();
    if (!this.from_1.equals(tmp0_other_with_cast.from_1))
      return false;
    if (!this.to_1.equals(tmp0_other_with_cast.to_1))
      return false;
    return true;
  };
  function Kick(from, to) {
    this.from_1 = from;
    this.to_1 = to;
  }
  protoOf(Kick).toString = function () {
    return 'Kick(from=' + this.from_1.toString() + ', to=' + this.to_1.toString() + ')';
  };
  protoOf(Kick).hashCode = function () {
    var result = this.from_1.hashCode();
    result = imul(result, 31) + this.to_1.hashCode() | 0;
    return result;
  };
  protoOf(Kick).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof Kick))
      return false;
    var tmp0_other_with_cast = other instanceof Kick ? other : THROW_CCE();
    if (!this.from_1.equals(tmp0_other_with_cast.from_1))
      return false;
    if (!this.to_1.equals(tmp0_other_with_cast.to_1))
      return false;
    return true;
  };
  function Catch(side) {
    this.side_1 = side;
  }
  protoOf(Catch).toString = function () {
    return 'Catch(side=' + this.side_1.toString() + ')';
  };
  protoOf(Catch).hashCode = function () {
    return this.side_1.hashCode();
  };
  protoOf(Catch).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof Catch))
      return false;
    var tmp0_other_with_cast = other instanceof Catch ? other : THROW_CCE();
    if (!this.side_1.equals(tmp0_other_with_cast.side_1))
      return false;
    return true;
  };
  function ActionRecord(action, side, turnsBefore) {
    this.action_1 = action;
    this.side_1 = side;
    this.turnsBefore_1 = turnsBefore;
  }
  protoOf(ActionRecord).toString = function () {
    return 'ActionRecord(action=' + toString_1(this.action_1) + ', side=' + toString_0(this.side_1) + ', turnsBefore=' + this.turnsBefore_1 + ')';
  };
  protoOf(ActionRecord).hashCode = function () {
    var result = hashCode(this.action_1);
    result = imul(result, 31) + (this.side_1 == null ? 0 : this.side_1.hashCode()) | 0;
    result = imul(result, 31) + this.turnsBefore_1 | 0;
    return result;
  };
  protoOf(ActionRecord).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof ActionRecord))
      return false;
    var tmp0_other_with_cast = other instanceof ActionRecord ? other : THROW_CCE();
    if (!equals(this.action_1, tmp0_other_with_cast.action_1))
      return false;
    if (!equals(this.side_1, tmp0_other_with_cast.side_1))
      return false;
    if (!(this.turnsBefore_1 === tmp0_other_with_cast.turnsBefore_1))
      return false;
    return true;
  };
  function PositionVisit(key, turn, ballActionBy, previous) {
    this.key_1 = key;
    this.turn_1 = turn;
    this.ballActionBy_1 = ballActionBy;
    this.previous_1 = previous;
  }
  function Companion_12() {
  }
  protoOf(Companion_12).initial_w7zqdg_k$ = function () {
    return new GameState();
  };
  var Companion_instance_12;
  function Companion_getInstance_12() {
    return Companion_instance_12;
  }
  function GameState(board, phase, turns, winner, records, message, currentRules, defensiveAttempts, positions, warning) {
    board = board === VOID ? Companion_instance_11.initial_w7zqdg_k$() : board;
    phase = phase === VOID ? GamePhase_LAYOUT_getInstance() : phase;
    turns = turns === VOID ? 0 : turns;
    winner = winner === VOID ? null : winner;
    records = records === VOID ? emptyList() : records;
    message = message === VOID ? '\u5E03\u5C40\u9636\u6BB5\uFF1A\u767D\u65B9\u5148\u6446\u4E00\u679A\u68CB\u3002' : message;
    currentRules = currentRules === VOID ? true : currentRules;
    defensiveAttempts = defensiveAttempts === VOID ? 0 : defensiveAttempts;
    positions = positions === VOID ? null : positions;
    warning = warning === VOID ? '' : warning;
    this.board_1 = board;
    this.phase_1 = phase;
    this.turns_1 = turns;
    this.winner_1 = winner;
    this.records_1 = records;
    this.message_1 = message;
    this.currentRules_1 = currentRules;
    this.defensiveAttempts_1 = defensiveAttempts;
    this.positions_1 = positions;
    this.warning_1 = warning;
  }
  protoOf(GameState).copy_77uoun_k$ = function (board, phase, turns, winner, records, message, currentRules, defensiveAttempts, positions, warning) {
    return new GameState(board, phase, turns, winner, records, message, currentRules, defensiveAttempts, positions, warning);
  };
  protoOf(GameState).copy$default_re1yhg_k$ = function (board, phase, turns, winner, records, message, currentRules, defensiveAttempts, positions, warning, $super) {
    board = board === VOID ? this.board_1 : board;
    phase = phase === VOID ? this.phase_1 : phase;
    turns = turns === VOID ? this.turns_1 : turns;
    winner = winner === VOID ? this.winner_1 : winner;
    records = records === VOID ? this.records_1 : records;
    message = message === VOID ? this.message_1 : message;
    currentRules = currentRules === VOID ? this.currentRules_1 : currentRules;
    defensiveAttempts = defensiveAttempts === VOID ? this.defensiveAttempts_1 : defensiveAttempts;
    positions = positions === VOID ? this.positions_1 : positions;
    warning = warning === VOID ? this.warning_1 : warning;
    return $super === VOID ? this.copy_77uoun_k$(board, phase, turns, winner, records, message, currentRules, defensiveAttempts, positions, warning) : $super.copy_77uoun_k$.call(this, board, phase, turns, winner, records, message, currentRules, defensiveAttempts, positions, warning);
  };
  protoOf(GameState).toString = function () {
    return 'GameState(board=' + toString_1(this.board_1) + ', phase=' + this.phase_1.toString() + ', turns=' + this.turns_1 + ', winner=' + toString_0(this.winner_1) + ', records=' + toString_1(this.records_1) + ', message=' + this.message_1 + ', currentRules=' + this.currentRules_1 + ', defensiveAttempts=' + this.defensiveAttempts_1 + ', positions=' + toString_0(this.positions_1) + ', warning=' + this.warning_1 + ')';
  };
  protoOf(GameState).hashCode = function () {
    var result = hashCode(this.board_1);
    result = imul(result, 31) + this.phase_1.hashCode() | 0;
    result = imul(result, 31) + this.turns_1 | 0;
    result = imul(result, 31) + (this.winner_1 == null ? 0 : this.winner_1.hashCode()) | 0;
    result = imul(result, 31) + hashCode(this.records_1) | 0;
    result = imul(result, 31) + getStringHashCode(this.message_1) | 0;
    result = imul(result, 31) + getBooleanHashCode(this.currentRules_1) | 0;
    result = imul(result, 31) + this.defensiveAttempts_1 | 0;
    result = imul(result, 31) + (this.positions_1 == null ? 0 : hashCode(this.positions_1)) | 0;
    result = imul(result, 31) + getStringHashCode(this.warning_1) | 0;
    return result;
  };
  protoOf(GameState).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof GameState))
      return false;
    var tmp0_other_with_cast = other instanceof GameState ? other : THROW_CCE();
    if (!equals(this.board_1, tmp0_other_with_cast.board_1))
      return false;
    if (!this.phase_1.equals(tmp0_other_with_cast.phase_1))
      return false;
    if (!(this.turns_1 === tmp0_other_with_cast.turns_1))
      return false;
    if (!equals(this.winner_1, tmp0_other_with_cast.winner_1))
      return false;
    if (!equals(this.records_1, tmp0_other_with_cast.records_1))
      return false;
    if (!(this.message_1 === tmp0_other_with_cast.message_1))
      return false;
    if (!(this.currentRules_1 === tmp0_other_with_cast.currentRules_1))
      return false;
    if (!(this.defensiveAttempts_1 === tmp0_other_with_cast.defensiveAttempts_1))
      return false;
    if (!equals(this.positions_1, tmp0_other_with_cast.positions_1))
      return false;
    if (!(this.warning_1 === tmp0_other_with_cast.warning_1))
      return false;
    return true;
  };
  function RuleResult(state, error) {
    error = error === VOID ? null : error;
    this.state_1 = state;
    this.error_1 = error;
  }
  protoOf(RuleResult).get_accepted_3q6ttc_k$ = function () {
    return this.error_1 == null;
  };
  protoOf(RuleResult).toString = function () {
    return 'RuleResult(state=' + this.state_1.toString() + ', error=' + this.error_1 + ')';
  };
  protoOf(RuleResult).hashCode = function () {
    var result = this.state_1.hashCode();
    result = imul(result, 31) + (this.error_1 == null ? 0 : getStringHashCode(this.error_1)) | 0;
    return result;
  };
  protoOf(RuleResult).equals = function (other) {
    if (this === other)
      return true;
    if (!(other instanceof RuleResult))
      return false;
    var tmp0_other_with_cast = other instanceof RuleResult ? other : THROW_CCE();
    if (!this.state_1.equals(tmp0_other_with_cast.state_1))
      return false;
    if (!(this.error_1 == tmp0_other_with_cast.error_1))
      return false;
    return true;
  };
  function Side_WHITE_getInstance() {
    Side_initEntries();
    return Side_WHITE_instance;
  }
  function Side_BLACK_getInstance() {
    Side_initEntries();
    return Side_BLACK_instance;
  }
  function PieceKind_ROOK_getInstance() {
    PieceKind_initEntries();
    return PieceKind_ROOK_instance;
  }
  function PieceKind_KNIGHT_getInstance() {
    PieceKind_initEntries();
    return PieceKind_KNIGHT_instance;
  }
  function PieceKind_BISHOP_getInstance() {
    PieceKind_initEntries();
    return PieceKind_BISHOP_instance;
  }
  function PieceKind_KING_getInstance() {
    PieceKind_initEntries();
    return PieceKind_KING_instance;
  }
  function PieceKind_QUEEN_getInstance() {
    PieceKind_initEntries();
    return PieceKind_QUEEN_instance;
  }
  function Terrain_OFF_BOARD_getInstance() {
    Terrain_initEntries();
    return Terrain_OFF_BOARD_instance;
  }
  function Terrain_LIGHT_getInstance() {
    Terrain_initEntries();
    return Terrain_LIGHT_instance;
  }
  function Terrain_DARK_getInstance() {
    Terrain_initEntries();
    return Terrain_DARK_instance;
  }
  function Terrain_WHITE_GOAL_getInstance() {
    Terrain_initEntries();
    return Terrain_WHITE_GOAL_instance;
  }
  function Terrain_BLACK_GOAL_getInstance() {
    Terrain_initEntries();
    return Terrain_BLACK_GOAL_instance;
  }
  function Terrain_STAGING_getInstance() {
    Terrain_initEntries();
    return Terrain_STAGING_instance;
  }
  function GamePhase_LAYOUT_getInstance() {
    GamePhase_initEntries();
    return GamePhase_LAYOUT_instance;
  }
  function GamePhase_BALL_PLACEMENT_getInstance() {
    GamePhase_initEntries();
    return GamePhase_BALL_PLACEMENT_instance;
  }
  function GamePhase_PLAY_getInstance() {
    GamePhase_initEntries();
    return GamePhase_PLAY_instance;
  }
  function GamePhase_FINISHED_getInstance() {
    GamePhase_initEntries();
    return GamePhase_FINISHED_instance;
  }
  function FootballMatch$legalTargets$lambda(this$0, $mode, $from) {
    return function (to) {
      var tmp;
      if (!this$0.state_1.board_1.get_vahm3r_k$(to).terrain_1.get_isBoardCell_6t6rxx_k$()) {
        return false;
      }
      var action = $mode === 'K' ? new Kick($from, to) : new Move($from, to);
      return ChessballRules_instance.apply_drv72p_k$(this$0.state_1, action).get_accepted_3q6ttc_k$();
    };
  }
  function FootballMatch$legalTargets$lambda_0(it) {
    return imul(it.row_1, 14) + it.col_1 | 0;
  }
  function FootballMatch$cells$lambda(this$0) {
    return function (pos) {
      var sq = this$0.state_1.board_1.get_vahm3r_k$(pos);
      var piece = sq.piece_1;
      var tmp;
      if (!(piece == null)) {
        var tmp_0 = piece.side_1.equals(Side_WHITE_getInstance()) ? 'w' : 'b';
        // Inline function 'kotlin.text.lowercase' call
        // Inline function 'kotlin.js.asDynamic' call
        tmp = tmp_0 + piece.kind_1.name_1.toLowerCase() + (piece.hasBall_1 ? '*' : '');
      } else if (sq.looseBall_1) {
        tmp = 'ball';
      } else {
        // Inline function 'kotlin.text.lowercase' call
        // Inline function 'kotlin.js.asDynamic' call
        tmp = sq.terrain_1.name_1.toLowerCase();
      }
      return tmp;
    };
  }
  function FootballMatch() {
    this.state_1 = Companion_instance_12.initial_w7zqdg_k$();
  }
  protoOf(FootballMatch).set_state_ddxwvj_k$ = function (_set____db54di) {
    this.state_1 = _set____db54di;
  };
  protoOf(FootballMatch).get_state_izox90_k$ = function () {
    return this.state_1;
  };
  protoOf(FootballMatch).get_phase_iwuvki_k$ = function () {
    return this.state_1.phase_1.name_1;
  };
  protoOf(FootballMatch).get_winner_lds3ew_k$ = function () {
    var tmp0_safe_receiver = this.state_1.winner_1;
    var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.name_1;
    return tmp1_elvis_lhs == null ? '' : tmp1_elvis_lhs;
  };
  protoOf(FootballMatch).get_message_h23axq_k$ = function () {
    return this.state_1.message_1;
  };
  protoOf(FootballMatch).get_warning_jv0q7n_k$ = function () {
    return this.state_1.warning_1;
  };
  protoOf(FootballMatch).get_movementSide_a9rifl_k$ = function () {
    return ChessballRules_instance.sideByTurns_f19tf4_k$(this.state_1.turns_1).name_1;
  };
  protoOf(FootballMatch).get_defensiveRemaining_o62bws_k$ = function () {
    return 3 - this.state_1.defensiveAttempts_1 | 0;
  };
  protoOf(FootballMatch).get_currentRules_smzjuv_k$ = function () {
    return this.state_1.currentRules_1;
  };
  protoOf(FootballMatch).useLegacyRules = function () {
    // Inline function 'kotlin.require' call
    // Inline function 'kotlin.contracts.contract' call
    if (!this.state_1.phase_1.equals(GamePhase_LAYOUT_getInstance())) {
      // Inline function 'FootballMatch.useLegacyRules.<anonymous>' call
      var message = '\u4EC5\u53EF\u5728\u5E03\u5C40\u9636\u6BB5\u9009\u62E9\u65E7\u89C4\u5219';
      throw IllegalArgumentException_init_$Create$_0(toString_1(message));
    }
    this.state_1 = this.state_1.copy$default_re1yhg_k$(VOID, VOID, VOID, VOID, VOID, VOID, false);
  };
  protoOf(FootballMatch).get_turns_izap9p_k$ = function () {
    return this.state_1.turns_1;
  };
  protoOf(FootballMatch).get_actor_ioj5qk_k$ = function () {
    var tmp;
    switch (this.state_1.phase_1.ordinal_1) {
      case 0:
        tmp = ChessballRules_instance.layoutSide_pusfs5_k$(this.state_1.board_1).name_1;
        break;
      case 1:
        tmp = 'BLACK';
        break;
      case 2:
        tmp = ChessballRules_instance.activeSide_uiw03i_k$(this.state_1).name_1;
        break;
      case 3:
        tmp = '';
        break;
      default:
        noWhenBranchMatchedException();
        break;
    }
    return tmp;
  };
  protoOf(FootballMatch).apply = function (side, line) {
    var tmp0_elvis_lhs = parse(line);
    var tmp;
    if (tmp0_elvis_lhs == null) {
      return '\u65E0\u6548\u7740\u6CD5';
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var action = tmp;
    var tmp_0;
    var tmp_1;
    if (action instanceof Catch) {
      tmp_1 = !(action.side_1.name_1 === side);
    } else {
      tmp_1 = false;
    }
    if (tmp_1) {
      tmp_0 = true;
    } else {
      var tmp_2;
      if (!(action instanceof Catch)) {
        tmp_2 = !(this.actor === side);
      } else {
        tmp_2 = false;
      }
      tmp_0 = tmp_2;
    }
    if (tmp_0)
      return '\u5C1A\u672A\u8F6E\u5230\u672C\u65B9';
    var result = ChessballRules_instance.apply_drv72p_k$(this.state_1, action);
    if (!result.get_accepted_3q6ttc_k$()) {
      var tmp1_elvis_lhs = result.error_1;
      return tmp1_elvis_lhs == null ? '\u975E\u6CD5\u7740\u6CD5' : tmp1_elvis_lhs;
    }
    this.state_1 = result.state_1.copy$default_re1yhg_k$(VOID, VOID, VOID, VOID, emptyList());
    return '';
  };
  protoOf(FootballMatch).copyPosition = function () {
    // Inline function 'kotlin.also' call
    var this_0 = new FootballMatch();
    // Inline function 'kotlin.contracts.contract' call
    // Inline function 'FootballMatch.copyPosition.<anonymous>' call
    this_0.state_1 = this.state_1;
    return this_0;
  };
  protoOf(FootballMatch).catchSource = function (side) {
    var team = valueOf(side);
    var tmp0_safe_receiver = ChessballRules_instance.kingCatchPositions_g7aysv_k$(this.state_1, team);
    var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : tmp0_safe_receiver.second_1;
    var tmp;
    if (tmp1_elvis_lhs == null) {
      return '';
    } else {
      tmp = tmp1_elvis_lhs;
    }
    var source = tmp;
    var tmp2_elvis_lhs = this.state_1.board_1.get_vahm3r_k$(source).piece_1;
    var tmp_0;
    if (tmp2_elvis_lhs == null) {
      return 'loose';
    } else {
      tmp_0 = tmp2_elvis_lhs;
    }
    var holder = tmp_0;
    return holder.side_1.equals(team) ? 'own' : 'opponent';
  };
  protoOf(FootballMatch).legalTargets = function (fromIndex, mode) {
    if (!this.state_1.phase_1.equals(GamePhase_PLAY_getInstance()) || !(0 <= fromIndex ? fromIndex < 154 : false)) {
      // Inline function 'kotlin.intArrayOf' call
      return new Int32Array([]);
    }
    var from = new Position(fromIndex / 14 | 0, fromIndex % 14 | 0);
    var tmp0_elvis_lhs = this.state_1.board_1.get_vahm3r_k$(from).piece_1;
    var tmp;
    if (tmp0_elvis_lhs == null) {
      // Inline function 'kotlin.intArrayOf' call
      return new Int32Array([]);
    } else {
      tmp = tmp0_elvis_lhs;
    }
    var piece = tmp;
    if (!piece.side_1.equals(ChessballRules_instance.activeSide_uiw03i_k$(this.state_1))) {
      // Inline function 'kotlin.intArrayOf' call
      return new Int32Array([]);
    }
    if (!(mode === 'M') && !(mode === 'K') || (mode === 'K' && !piece.hasBall_1)) {
      // Inline function 'kotlin.intArrayOf' call
      return new Int32Array([]);
    }
    var tmp_0 = this.state_1.board_1.positions_s8dgfe_k$();
    var tmp_1 = filter(tmp_0, FootballMatch$legalTargets$lambda(this, mode, from));
    return toIntArray(toList_1(map(tmp_1, FootballMatch$legalTargets$lambda_0)));
  };
  protoOf(FootballMatch).cells = function () {
    // Inline function 'kotlin.collections.toTypedArray' call
    var tmp = this.state_1.board_1.positions_s8dgfe_k$();
    var this_0 = toList_1(map(tmp, FootballMatch$cells$lambda(this)));
    return copyToArray(this_0);
  };
  function FootballBot(side, seed, fast, possession, advance, support, shot) {
    this.seat_1 = valueOf(side);
    this.bot_1 = new StrategicChessballAi(this.seat_1, this.seat_1.equals(Side_WHITE_getInstance()), Random_0(seed), fast, new EvaluationWeights(possession, advance, support, shot));
  }
  protoOf(FootballBot).choose = function (match) {
    var tmp0_safe_receiver = this.bot_1.chooseAction_pw5u4y_k$(match.state_1);
    var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : wire(tmp0_safe_receiver);
    return tmp1_elvis_lhs == null ? '' : tmp1_elvis_lhs;
  };
  function wire(_this__u8e3s4) {
    var tmp;
    if (_this__u8e3s4 instanceof Layout) {
      tmp = wire$pair('L', _this__u8e3s4.from_1, _this__u8e3s4.to_1);
    } else {
      if (_this__u8e3s4 instanceof Move) {
        tmp = wire$pair('M', _this__u8e3s4.from_1, _this__u8e3s4.to_1);
      } else {
        if (_this__u8e3s4 instanceof Kick) {
          tmp = wire$pair('K', _this__u8e3s4.from_1, _this__u8e3s4.to_1);
        } else {
          if (_this__u8e3s4 instanceof PlaceBall) {
            tmp = 'B ' + _this__u8e3s4.at_1.row_1 + ' ' + _this__u8e3s4.at_1.col_1;
          } else {
            if (_this__u8e3s4 instanceof Catch) {
              tmp = 'C ' + _this__u8e3s4.side_1.name_1;
            } else {
              noWhenBranchMatchedException();
            }
          }
        }
      }
    }
    return tmp;
  }
  function parse(line) {
    var fields = split(line, charArrayOf([_Char___init__impl__6a9atx(32)]));
    if (fields.get_size_woubt6_k$() === 2 && fields.get_c1px32_k$(0) === 'C') {
      // Inline function 'kotlin.collections.find' call
      var this_0 = get_entries();
      var tmp$ret$1;
      $l$block: {
        // Inline function 'kotlin.collections.firstOrNull' call
        var tmp0_iterator = this_0.iterator_jk1svi_k$();
        while (tmp0_iterator.hasNext_bitz1p_k$()) {
          var element = tmp0_iterator.next_20eer_k$();
          // Inline function 'parse.<anonymous>' call
          if (element.name_1 === fields.get_c1px32_k$(1)) {
            tmp$ret$1 = element;
            break $l$block;
          }
        }
        tmp$ret$1 = null;
      }
      var tmp0_safe_receiver = tmp$ret$1;
      var tmp;
      if (tmp0_safe_receiver == null) {
        tmp = null;
      } else {
        // Inline function 'kotlin.let' call
        // Inline function 'kotlin.contracts.contract' call
        // Inline function 'parse.<anonymous>' call
        tmp = new Catch(tmp0_safe_receiver);
      }
      return tmp;
    }
    var tmp1_elvis_lhs = parse$pos(fields, 1);
    var tmp_0;
    if (tmp1_elvis_lhs == null) {
      return null;
    } else {
      tmp_0 = tmp1_elvis_lhs;
    }
    var from = tmp_0;
    if (fields.get_size_woubt6_k$() === 3 && fields.get_c1px32_k$(0) === 'B')
      return new PlaceBall(from);
    if (!(fields.get_size_woubt6_k$() === 5))
      return null;
    var tmp2_elvis_lhs = parse$pos(fields, 3);
    var tmp_1;
    if (tmp2_elvis_lhs == null) {
      return null;
    } else {
      tmp_1 = tmp2_elvis_lhs;
    }
    var to = tmp_1;
    switch (fields.get_c1px32_k$(0)) {
      case 'L':
        return new Layout(from, to);
      case 'M':
        return new Move(from, to);
      case 'K':
        return new Kick(from, to);
      default:
        return null;
    }
  }
  function wire$pair(tag, a, b) {
    return tag + ' ' + a.row_1 + ' ' + a.col_1 + ' ' + b.row_1 + ' ' + b.col_1;
  }
  function parse$pos(fields, i) {
    var tmp0_safe_receiver = getOrNull_0(fields, i);
    var tmp1_elvis_lhs = tmp0_safe_receiver == null ? null : toIntOrNull(tmp0_safe_receiver);
    var tmp;
    if (tmp1_elvis_lhs == null) {
      return null;
    } else {
      tmp = tmp1_elvis_lhs;
    }
    var row = tmp;
    var tmp2_safe_receiver = getOrNull_0(fields, i + 1 | 0);
    var tmp3_elvis_lhs = tmp2_safe_receiver == null ? null : toIntOrNull(tmp2_safe_receiver);
    var tmp_0;
    if (tmp3_elvis_lhs == null) {
      return null;
    } else {
      tmp_0 = tmp3_elvis_lhs;
    }
    var col = tmp_0;
    // Inline function 'kotlin.takeIf' call
    var this_0 = new Position(row, col);
    // Inline function 'kotlin.contracts.contract' call
    var tmp_1;
    // Inline function 'parse.pos.<anonymous>' call
    if (this_0.inside_jksphg_k$()) {
      tmp_1 = this_0;
    } else {
      tmp_1 = null;
    }
    return tmp_1;
  }
  //region block: post-declaration
  protoOf(InternalHashMap).containsAllEntries_m9iqdx_k$ = containsAllEntries;
  defineProp(protoOf(FootballMatch), 'phase', protoOf(FootballMatch).get_phase_iwuvki_k$);
  defineProp(protoOf(FootballMatch), 'winner', protoOf(FootballMatch).get_winner_lds3ew_k$);
  defineProp(protoOf(FootballMatch), 'message', protoOf(FootballMatch).get_message_h23axq_k$);
  defineProp(protoOf(FootballMatch), 'warning', protoOf(FootballMatch).get_warning_jv0q7n_k$);
  defineProp(protoOf(FootballMatch), 'movementSide', protoOf(FootballMatch).get_movementSide_a9rifl_k$);
  defineProp(protoOf(FootballMatch), 'defensiveRemaining', protoOf(FootballMatch).get_defensiveRemaining_o62bws_k$);
  defineProp(protoOf(FootballMatch), 'currentRules', protoOf(FootballMatch).get_currentRules_smzjuv_k$);
  defineProp(protoOf(FootballMatch), 'turns', protoOf(FootballMatch).get_turns_izap9p_k$);
  defineProp(protoOf(FootballMatch), 'actor', protoOf(FootballMatch).get_actor_ioj5qk_k$);
  //endregion
  //region block: init
  Unit_instance = new Unit();
  Companion_instance = new Companion();
  _stableSortingIsSupported = null;
  Companion_instance_2 = new Companion_2();
  CompletedContinuation_instance = new CompletedContinuation();
  Companion_instance_3 = new Companion_3();
  Companion_instance_4 = new Companion_4();
  Companion_instance_5 = new Companion_5();
  EmptyIterator_instance = new EmptyIterator();
  Key_instance = new Key();
  Companion_instance_8 = new Companion_8();
  Companion_instance_9 = new Companion_9();
  ChessballRules_instance = new ChessballRules();
  Companion_instance_11 = new Companion_11();
  Companion_instance_12 = new Companion_12();
  //endregion
  //region block: exports
  function $jsExportAll$(_) {
    _.FootballMatch = FootballMatch;
    _.FootballBot = FootballBot;
  }
  $jsExportAll$(_);
  //endregion
  return _;
}));
